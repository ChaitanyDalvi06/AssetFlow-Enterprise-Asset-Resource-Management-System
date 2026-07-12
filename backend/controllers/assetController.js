const Asset = require('../models/Asset');
const AssetCategory = require('../models/AssetCategory');
const Allocation = require('../models/Allocation');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get all assets with filters
// @route   GET /api/assets
exports.getAssets = async (req, res) => {
  try {
    const { category, department, status, location, search, page = 1, limit = 20 } = req.query;
    const query = { isActive: true };

    // Enforce role-based query scoping
    if (req.user.role === 'department_head') {
      query.department = req.user.department;
    } else if (req.user.role === 'employee') {
      query.currentHolder = req.user.id;
    } else if (department) {
      query.department = department;
    }

    if (category) query.category = category;
    if (status) query.status = status;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { assetTag: { $regex: search, $options: 'i' } },
        { serialNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Asset.countDocuments(query);
    const assets = await Asset.find(query)
      .populate('category', 'name code')
      .populate('department', 'name code')
      .populate('currentHolder', 'name email employeeId')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      assets,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching assets' });
  }
};

// @desc    Get single asset with history
// @route   GET /api/assets/:id
exports.getAssetById = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id)
      .populate('category', 'name code customFields')
      .populate('department', 'name code')
      .populate('currentHolder', 'name email employeeId');

    if (!asset) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }

    // Get allocation history
    const allocationHistory = await Allocation.find({ asset: asset._id })
      .populate('allocatedTo', 'name email employeeId')
      .populate('allocatedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(20);

    // Get maintenance history
    const maintenanceHistory = await MaintenanceRequest.find({ asset: asset._id })
      .populate('raisedBy', 'name')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({
      success: true,
      asset,
      allocationHistory,
      maintenanceHistory
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching asset' });
  }
};

// @desc    Register new asset
// @route   POST /api/assets
exports.createAsset = async (req, res) => {
  try {
    const asset = await Asset.create(req.body);

    await ActivityLog.create({
      user: req.user.id,
      action: 'Asset Registered',
      entityType: 'Asset',
      entityId: asset._id,
      details: `Asset "${asset.name}" (${asset.assetTag}) registered`
    });

    const populated = await Asset.findById(asset._id)
      .populate('category', 'name code')
      .populate('department', 'name code');

    res.status(201).json({ success: true, asset: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Error registering asset' });
  }
};

// @desc    Update asset
// @route   PUT /api/assets/:id
exports.updateAsset = async (req, res) => {
  try {
    const asset = await Asset.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('category', 'name code')
      .populate('department', 'name code')
      .populate('currentHolder', 'name email employeeId');

    if (!asset) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }

    await ActivityLog.create({
      user: req.user.id,
      action: 'Asset Updated',
      entityType: 'Asset',
      entityId: asset._id,
      details: `Asset "${asset.name}" updated`
    });

    res.status(200).json({ success: true, asset });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating asset' });
  }
};

// @desc    Delete (retire) asset
// @route   DELETE /api/assets/:id
exports.deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findByIdAndUpdate(req.params.id, { status: 'Retired', isActive: false }, { new: true });
    if (!asset) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }

    await ActivityLog.create({
      user: req.user.id,
      action: 'Asset Retired',
      entityType: 'Asset',
      entityId: asset._id,
      details: `Asset "${asset.name}" retired`
    });

    res.status(200).json({ success: true, message: 'Asset retired successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retiring asset' });
  }
};

// --- Asset Category endpoints ---

// @desc    Get all categories
// @route   GET /api/assets/categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await AssetCategory.find({ isActive: true }).sort({ name: 1 });
    res.status(200).json({ success: true, categories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching categories' });
  }
};

// @desc    Create category
// @route   POST /api/assets/categories
exports.createCategory = async (req, res) => {
  try {
    const category = await AssetCategory.create(req.body);
    await ActivityLog.create({
      user: req.user.id,
      action: 'Category Created',
      entityType: 'AssetCategory',
      entityId: category._id,
      details: `Category "${category.name}" created`
    });
    res.status(201).json({ success: true, category });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Category name or code already exists' });
    }
    res.status(500).json({ success: false, message: error.message || 'Error creating category' });
  }
};

// @desc    Update category
// @route   PUT /api/assets/categories/:id
exports.updateCategory = async (req, res) => {
  try {
    const category = await AssetCategory.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.status(200).json({ success: true, category });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating category' });
  }
};

// @desc    Delete category
// @route   DELETE /api/assets/categories/:id
exports.deleteCategory = async (req, res) => {
  try {
    const category = await AssetCategory.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.status(200).json({ success: true, message: 'Category deactivated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deactivating category' });
  }
};
