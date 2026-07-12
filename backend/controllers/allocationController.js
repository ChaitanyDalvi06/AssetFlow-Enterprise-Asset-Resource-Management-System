const Asset = require('../models/Asset');
const Allocation = require('../models/Allocation');
const TransferRequest = require('../models/TransferRequest');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');

// @desc    Allocate asset to employee
// @route   POST /api/allocations
exports.allocateAsset = async (req, res) => {
  try {
    const { assetId, allocatedTo, department, expectedReturnDate, notes } = req.body;

    const asset = await Asset.findById(assetId);
    if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });

    // Conflict check: asset must be Available
    if (asset.status !== 'Available') {
      const currentHolder = await require('../models/User').findById(asset.currentHolder).select('name employeeId');
      return res.status(400).json({
        success: false,
        message: 'Asset is currently not available for allocation',
        conflict: {
          currentStatus: asset.status,
          currentHolder: currentHolder ? { name: currentHolder.name, employeeId: currentHolder.employeeId } : null
        }
      });
    }

    const allocation = await Allocation.create({
      asset: assetId,
      allocatedTo,
      allocatedBy: req.user.id,
      department,
      expectedReturnDate,
      notes,
      conditionAtCheckout: asset.condition
    });

    // Update asset status
    asset.status = 'Allocated';
    asset.currentHolder = allocatedTo;
    await asset.save();

    await ActivityLog.create({
      user: req.user.id,
      action: 'Asset Allocated',
      entityType: 'Allocation',
      entityId: allocation._id,
      details: `Asset ${asset.assetTag} allocated`
    });

    await Notification.create({
      user: allocatedTo,
      type: 'asset_assigned',
      title: 'Asset Assigned to You',
      message: `${asset.name} (${asset.assetTag}) has been assigned to you`,
      relatedEntityType: 'Asset',
      relatedEntityId: asset._id
    });

    const populated = await Allocation.findById(allocation._id)
      .populate('asset', 'name assetTag')
      .populate('allocatedTo', 'name email employeeId')
      .populate('allocatedBy', 'name');

    res.status(201).json({ success: true, allocation: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Error allocating asset' });
  }
};

// @desc    Get all allocations
// @route   GET /api/allocations
exports.getAllocations = async (req, res) => {
  try {
    const { status, department, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    // Enforce role-based query scoping
    if (req.user.role === 'department_head') {
      query.department = req.user.department;
    } else if (req.user.role === 'employee') {
      query.allocatedTo = req.user.id;
    } else if (department) {
      query.department = department;
    }

    const total = await Allocation.countDocuments(query);
    const allocations = await Allocation.find(query)
      .populate('asset', 'name assetTag status condition')
      .populate('allocatedTo', 'name email employeeId')
      .populate('allocatedBy', 'name')
      .populate('department', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // Auto-flag overdue
    const now = new Date();
    for (const alloc of allocations) {
      if (alloc.status === 'Active' && alloc.expectedReturnDate && new Date(alloc.expectedReturnDate) < now) {
        alloc.status = 'Overdue';
        await Allocation.findByIdAndUpdate(alloc._id, { status: 'Overdue' });
      }
    }

    res.status(200).json({
      success: true,
      allocations,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching allocations' });
  }
};

// @desc    Return asset
// @route   PUT /api/allocations/:id/return
exports.returnAsset = async (req, res) => {
  try {
    const { conditionAtReturn, returnNotes } = req.body;

    const allocation = await Allocation.findById(req.params.id);
    if (!allocation) return res.status(404).json({ success: false, message: 'Allocation not found' });
    if (allocation.status === 'Returned') return res.status(400).json({ success: false, message: 'Asset already returned' });

    allocation.status = 'Returned';
    allocation.actualReturnDate = new Date();
    allocation.conditionAtReturn = conditionAtReturn || 'Good';
    allocation.returnNotes = returnNotes;
    await allocation.save();

    // Update asset status
    const asset = await Asset.findById(allocation.asset);
    asset.status = 'Available';
    asset.currentHolder = null;
    asset.condition = conditionAtReturn || asset.condition;
    await asset.save();

    await ActivityLog.create({
      user: req.user.id,
      action: 'Asset Returned',
      entityType: 'Allocation',
      entityId: allocation._id,
      details: `Asset ${asset.assetTag} returned`
    });

    res.status(200).json({ success: true, message: 'Asset returned successfully', allocation });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error returning asset' });
  }
};

// --- Transfer Requests ---

// @desc    Create transfer request
// @route   POST /api/allocations/transfers
exports.createTransfer = async (req, res) => {
  try {
    const { assetId, requestedFor, toDepartment, justification, expectedReturnDate } = req.body;

    const asset = await Asset.findById(assetId).populate('currentHolder', 'name');
    if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });

    const transfer = await TransferRequest.create({
      asset: assetId,
      requestedBy: req.user.id,
      requestedFor,
      fromDepartment: asset.department,
      toDepartment,
      justification,
      expectedReturnDate
    });

    await ActivityLog.create({
      user: req.user.id,
      action: 'Transfer Requested',
      entityType: 'TransferRequest',
      entityId: transfer._id,
      details: `Transfer requested for ${asset.assetTag}`
    });

    const populated = await TransferRequest.findById(transfer._id)
      .populate('asset', 'name assetTag status')
      .populate('requestedBy', 'name')
      .populate('requestedFor', 'name email employeeId');

    res.status(201).json({ success: true, transfer: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Error creating transfer' });
  }
};

// @desc    Get transfer requests
// @route   GET /api/allocations/transfers
exports.getTransfers = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    // Enforce role-based query scoping
    if (req.user.role === 'department_head') {
      query.$or = [
        { fromDepartment: req.user.department },
        { toDepartment: req.user.department }
      ];
    } else if (req.user.role === 'employee') {
      query.$or = [
        { requestedBy: req.user.id },
        { requestedFor: req.user.id }
      ];
    }

    const total = await TransferRequest.countDocuments(query);
    const transfers = await TransferRequest.find(query)
      .populate('asset', 'name assetTag status')
      .populate('requestedBy', 'name email')
      .populate('requestedFor', 'name email employeeId')
      .populate('fromDepartment', 'name')
      .populate('toDepartment', 'name')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      transfers,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching transfers' });
  }
};

// @desc    Approve/reject transfer
// @route   PUT /api/allocations/transfers/:id/approve
exports.approveTransfer = async (req, res) => {
  try {
    const { action, rejectionReason } = req.body; // action: 'approve' or 'reject'

    const transfer = await TransferRequest.findById(req.params.id);
    if (!transfer) return res.status(404).json({ success: false, message: 'Transfer not found' });
    if (transfer.status !== 'Requested') return res.status(400).json({ success: false, message: 'Transfer already processed' });

    if (action === 'approve') {
      transfer.status = 'Approved';
      transfer.approvedBy = req.user.id;
      transfer.approvalDate = new Date();

      // Update old allocation
      await Allocation.findOneAndUpdate(
        { asset: transfer.asset, status: 'Active' },
        { status: 'Transferred' }
      );

      // Create new allocation
      await Allocation.create({
        asset: transfer.asset,
        allocatedTo: transfer.requestedFor,
        allocatedBy: req.user.id,
        department: transfer.toDepartment,
        expectedReturnDate: transfer.expectedReturnDate
      });

      // Update asset
      const asset = await Asset.findById(transfer.asset);
      asset.currentHolder = transfer.requestedFor;
      asset.department = transfer.toDepartment;
      await asset.save();

      transfer.status = 'Completed';
      transfer.completedDate = new Date();

      await Notification.create({
        user: transfer.requestedBy,
        type: 'transfer_approved',
        title: 'Transfer Approved',
        message: `Your transfer request for ${asset.assetTag} has been approved`,
        relatedEntityType: 'TransferRequest',
        relatedEntityId: transfer._id
      });
    } else {
      transfer.status = 'Rejected';
      transfer.rejectionReason = rejectionReason;

      await Notification.create({
        user: transfer.requestedBy,
        type: 'transfer_rejected',
        title: 'Transfer Rejected',
        message: `Your transfer request has been rejected: ${rejectionReason}`,
        relatedEntityType: 'TransferRequest',
        relatedEntityId: transfer._id
      });
    }

    await transfer.save();

    await ActivityLog.create({
      user: req.user.id,
      action: `Transfer ${action === 'approve' ? 'Approved' : 'Rejected'}`,
      entityType: 'TransferRequest',
      entityId: transfer._id
    });

    res.status(200).json({ success: true, transfer });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error processing transfer' });
  }
};
