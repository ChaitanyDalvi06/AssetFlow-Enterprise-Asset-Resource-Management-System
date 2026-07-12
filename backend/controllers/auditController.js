const AuditCycle = require('../models/AuditCycle');
const Asset = require('../models/Asset');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');

// @desc    Get audit cycles
// @route   GET /api/audits
exports.getAuditCycles = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;

    const total = await AuditCycle.countDocuments(query);
    const audits = await AuditCycle.find(query)
      .populate('auditors', 'name email employeeId')
      .populate('scopeDepartment', 'name')
      .populate('createdBy', 'name')
      .populate('assets.asset', 'name assetTag status location')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({ success: true, audits, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching audit cycles' });
  }
};

// @desc    Create audit cycle
// @route   POST /api/audits
exports.createAuditCycle = async (req, res) => {
  try {
    const { name, description, scope, scopeTarget, scopeDepartment, startDate, endDate, auditors } = req.body;

    // Get assets in scope
    const assetQuery = { isActive: true };
    if (scope === 'department' && scopeDepartment) {
      assetQuery.department = scopeDepartment;
    } else if (scope === 'location' && scopeTarget) {
      assetQuery.location = { $regex: scopeTarget, $options: 'i' };
    }

    const assetsInScope = await Asset.find(assetQuery).select('_id location');

    const audit = await AuditCycle.create({
      name, description, scope, scopeTarget, scopeDepartment,
      startDate, endDate,
      auditors,
      createdBy: req.user.id,
      assets: assetsInScope.map(a => ({
        asset: a._id,
        expectedLocation: a.location,
        verificationStatus: 'Pending'
      }))
    });

    // Notify auditors
    for (const auditorId of auditors) {
      await Notification.create({
        user: auditorId,
        type: 'audit_assigned',
        title: 'Audit Assignment',
        message: `You have been assigned as an auditor for "${name}"`,
        relatedEntityType: 'AuditCycle',
        relatedEntityId: audit._id
      });
    }

    await ActivityLog.create({
      user: req.user.id,
      action: 'Audit Cycle Created',
      entityType: 'AuditCycle',
      entityId: audit._id,
      details: `Audit cycle "${name}" created with ${assetsInScope.length} assets`
    });

    const populated = await AuditCycle.findById(audit._id)
      .populate('auditors', 'name email')
      .populate('assets.asset', 'name assetTag');

    res.status(201).json({ success: true, audit: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Error creating audit cycle' });
  }
};

// @desc    Verify asset in audit
// @route   PUT /api/audits/:id/verify
exports.verifyAsset = async (req, res) => {
  try {
    const { assetId, verificationStatus, notes } = req.body;

    const audit = await AuditCycle.findById(req.params.id);
    if (!audit) return res.status(404).json({ success: false, message: 'Audit cycle not found' });
    if (audit.status === 'Completed') return res.status(400).json({ success: false, message: 'Audit cycle already completed' });

    const assetEntry = audit.assets.find(a => a.asset.toString() === assetId);
    if (!assetEntry) return res.status(404).json({ success: false, message: 'Asset not in this audit scope' });

    assetEntry.verificationStatus = verificationStatus;
    assetEntry.notes = notes;
    assetEntry.verifiedBy = req.user.id;
    assetEntry.verifiedAt = new Date();

    await audit.save();

    // If flagged, update asset status
    if (verificationStatus === 'Missing') {
      await Asset.findByIdAndUpdate(assetId, { status: 'Lost' });
    }

    // Update last audit date on asset
    await Asset.findByIdAndUpdate(assetId, { lastAuditDate: new Date() });

    res.status(200).json({ success: true, message: `Asset marked as ${verificationStatus}`, audit });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error verifying asset' });
  }
};

// @desc    Close audit cycle
// @route   PUT /api/audits/:id/close
exports.closeAuditCycle = async (req, res) => {
  try {
    const audit = await AuditCycle.findById(req.params.id);
    if (!audit) return res.status(404).json({ success: false, message: 'Audit cycle not found' });
    if (audit.status === 'Completed') return res.status(400).json({ success: false, message: 'Already completed' });

    audit.status = 'Completed';
    audit.completedDate = new Date();

    // Update asset statuses for confirmed-missing items
    for (const entry of audit.assets) {
      if (entry.verificationStatus === 'Missing') {
        await Asset.findByIdAndUpdate(entry.asset, { status: 'Lost' });
      }
    }

    await audit.save();

    await ActivityLog.create({
      user: req.user.id,
      action: 'Audit Cycle Closed',
      entityType: 'AuditCycle',
      entityId: audit._id,
      details: `Audit cycle "${audit.name}" closed`
    });

    res.status(200).json({ success: true, message: 'Audit cycle closed', audit });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error closing audit cycle' });
  }
};

// @desc    Pause/resume audit
// @route   PUT /api/audits/:id/toggle
exports.toggleAuditStatus = async (req, res) => {
  try {
    const audit = await AuditCycle.findById(req.params.id);
    if (!audit) return res.status(404).json({ success: false, message: 'Not found' });
    if (audit.status === 'Completed') return res.status(400).json({ success: false, message: 'Cannot modify completed audit' });

    audit.status = audit.status === 'Active' ? 'Paused' : 'Active';
    await audit.save();

    res.status(200).json({ success: true, audit });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error toggling audit' });
  }
};

// @desc    Get discrepancy report for an audit
// @route   GET /api/audits/:id/report
exports.getDiscrepancyReport = async (req, res) => {
  try {
    const audit = await AuditCycle.findById(req.params.id)
      .populate('assets.asset', 'name assetTag status location department')
      .populate('assets.verifiedBy', 'name')
      .populate('auditors', 'name email');

    if (!audit) return res.status(404).json({ success: false, message: 'Audit not found' });

    const discrepancies = audit.assets.filter(a => ['Missing', 'Damaged'].includes(a.verificationStatus));
    const verified = audit.assets.filter(a => a.verificationStatus === 'Verified');
    const pending = audit.assets.filter(a => a.verificationStatus === 'Pending');

    res.status(200).json({
      success: true,
      report: {
        auditName: audit.name,
        status: audit.status,
        totalAssets: audit.assets.length,
        verified: verified.length,
        discrepancies: discrepancies.length,
        pending: pending.length,
        progress: audit.progress,
        discrepancyList: discrepancies,
        auditors: audit.auditors
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error generating report' });
  }
};
