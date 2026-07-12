const MaintenanceRequest = require('../models/MaintenanceRequest');
const Asset = require('../models/Asset');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');

// @desc    Get maintenance requests
// @route   GET /api/maintenance
exports.getRequests = async (req, res) => {
  try {
    const { status, priority, asset, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (asset) query.asset = asset;

    // Enforce role-based query scoping
    if (req.user.role === 'employee') {
      query.raisedBy = req.user.id;
    } else if (req.user.role === 'department_head') {
      const deptAssets = await Asset.find({ department: req.user.department }).select('_id');
      const assetIds = deptAssets.map(a => a._id);
      query.asset = { $in: assetIds };
    }

    const total = await MaintenanceRequest.countDocuments(query);
    const requests = await MaintenanceRequest.find(query)
      .populate('asset', 'name assetTag status condition')
      .populate('raisedBy', 'name email employeeId')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({ success: true, requests, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching maintenance requests' });
  }
};

// @desc    Raise maintenance request
// @route   POST /api/maintenance
exports.createRequest = async (req, res) => {
  try {
    const { assetId, description, priority, estimatedCost } = req.body;

    const asset = await Asset.findById(assetId);
    if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });

    const request = await MaintenanceRequest.create({
      asset: assetId,
      raisedBy: req.user.id,
      description,
      priority: priority || 'Medium',
      estimatedCost
    });

    await ActivityLog.create({
      user: req.user.id,
      action: 'Maintenance Request Raised',
      entityType: 'MaintenanceRequest',
      entityId: request._id,
      details: `Maintenance request raised for ${asset.assetTag}: ${description}`
    });

    const populated = await MaintenanceRequest.findById(request._id)
      .populate('asset', 'name assetTag')
      .populate('raisedBy', 'name email');

    res.status(201).json({ success: true, request: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Error creating request' });
  }
};

// @desc    Update maintenance request status (approval workflow)
// @route   PUT /api/maintenance/:id/status
exports.updateStatus = async (req, res) => {
  try {
    const { status, assignedTechnician, resolutionNotes, rejectionReason, actualCost } = req.body;

    const request = await MaintenanceRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    const asset = await Asset.findById(request.asset);

    // Handle status transitions
    switch (status) {
      case 'Approved':
        request.status = 'Approved';
        request.approvedBy = req.user.id;
        // Auto-update asset status to Under Maintenance
        if (asset) {
          asset.status = 'Under Maintenance';
          await asset.save();
        }
        await Notification.create({
          user: request.raisedBy,
          type: 'maintenance_approved',
          title: 'Maintenance Request Approved',
          message: `Your maintenance request for ${asset?.assetTag} has been approved`,
          relatedEntityType: 'MaintenanceRequest',
          relatedEntityId: request._id
        });
        break;

      case 'Rejected':
        request.status = 'Rejected';
        request.rejectionReason = rejectionReason;
        await Notification.create({
          user: request.raisedBy,
          type: 'maintenance_rejected',
          title: 'Maintenance Request Rejected',
          message: `Your maintenance request has been rejected: ${rejectionReason}`,
          relatedEntityType: 'MaintenanceRequest',
          relatedEntityId: request._id
        });
        break;

      case 'Technician Assigned':
        request.status = 'Technician Assigned';
        request.assignedTechnician = assignedTechnician;
        break;

      case 'In Progress':
        request.status = 'In Progress';
        break;

      case 'Resolved':
        request.status = 'Resolved';
        request.resolutionNotes = resolutionNotes;
        request.resolvedDate = new Date();
        request.actualCost = actualCost;
        // Revert asset status to Available
        if (asset) {
          asset.status = 'Available';
          await asset.save();
        }
        await Notification.create({
          user: request.raisedBy,
          type: 'maintenance_resolved',
          title: 'Maintenance Resolved',
          message: `Maintenance for ${asset?.assetTag} has been resolved`,
          relatedEntityType: 'MaintenanceRequest',
          relatedEntityId: request._id
        });
        break;

      default:
        return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    await request.save();

    await ActivityLog.create({
      user: req.user.id,
      action: `Maintenance ${status}`,
      entityType: 'MaintenanceRequest',
      entityId: request._id,
      details: `Maintenance request status changed to ${status}`
    });

    const populated = await MaintenanceRequest.findById(request._id)
      .populate('asset', 'name assetTag status')
      .populate('raisedBy', 'name')
      .populate('approvedBy', 'name');

    res.status(200).json({ success: true, request: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating request' });
  }
};
