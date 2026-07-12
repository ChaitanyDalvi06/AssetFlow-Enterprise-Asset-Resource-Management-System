const Department = require('../models/Department');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get all departments
// @route   GET /api/departments
exports.getDepartments = async (req, res) => {
  try {
    const { status, search } = req.query;
    const query = {};
    if (status) query.status = status;
    if (search) query.name = { $regex: search, $options: 'i' };

    const departments = await Department.find(query)
      .populate('head', 'name email employeeId')
      .populate('parentDepartment', 'name code')
      .sort({ name: 1 });

    res.status(200).json({ success: true, departments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching departments' });
  }
};

// @desc    Create department
// @route   POST /api/departments
exports.createDepartment = async (req, res) => {
  try {
    const department = await Department.create(req.body);
    
    await ActivityLog.create({
      user: req.user.id,
      action: 'Department Created',
      entityType: 'Department',
      entityId: department._id,
      details: `Department "${department.name}" created`
    });

    const populated = await Department.findById(department._id)
      .populate('head', 'name email employeeId')
      .populate('parentDepartment', 'name code');

    res.status(201).json({ success: true, department: populated });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Department name or code already exists' });
    }
    res.status(500).json({ success: false, message: error.message || 'Error creating department' });
  }
};

// @desc    Update department
// @route   PUT /api/departments/:id
exports.updateDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('head', 'name email employeeId')
      .populate('parentDepartment', 'name code');

    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    await ActivityLog.create({
      user: req.user.id,
      action: 'Department Updated',
      entityType: 'Department',
      entityId: department._id,
      details: `Department "${department.name}" updated`
    });

    res.status(200).json({ success: true, department });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating department' });
  }
};

// @desc    Delete (deactivate) department
// @route   DELETE /api/departments/:id
exports.deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(req.params.id, { status: 'Inactive' }, { new: true });
    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    await ActivityLog.create({
      user: req.user.id,
      action: 'Department Deactivated',
      entityType: 'Department',
      entityId: department._id,
      details: `Department "${department.name}" deactivated`
    });

    res.status(200).json({ success: true, message: 'Department deactivated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deactivating department' });
  }
};
