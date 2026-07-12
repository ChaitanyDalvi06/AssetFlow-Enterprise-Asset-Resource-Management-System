const Asset = require('../models/Asset');
const Allocation = require('../models/Allocation');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const Booking = require('../models/Booking');
const TransferRequest = require('../models/TransferRequest');
const AuditCycle = require('../models/AuditCycle');
const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');

// @desc    Get dashboard KPIs
// @route   GET /api/dashboard/kpis
exports.getDashboardKPIs = async (req, res) => {
  try {
    const isDeptHead = req.user.role === 'department_head';
    const isEmployee = req.user.role === 'employee';
    const userDeptId = req.user.department;
    const userId = req.user.id;

    // Build base queries
    const assetQuery = { isActive: true };
    if (isDeptHead) {
      assetQuery.department = userDeptId;
    } else if (isEmployee) {
      assetQuery.currentHolder = userId;
    }

    const totalAssets = await Asset.countDocuments(assetQuery);
    const assetsAvailable = isEmployee ? 0 : await Asset.countDocuments({ ...assetQuery, status: 'Available' });
    const assetsAllocated = await Asset.countDocuments({ ...assetQuery, status: 'Allocated' });
    const underMaintenance = await Asset.countDocuments({ ...assetQuery, status: 'Under Maintenance' });

    // Total asset value
    const valueResult = await Asset.aggregate([
      { $match: assetQuery },
      { $group: { _id: null, totalValue: { $sum: '$acquisitionCost' } } }
    ]);
    const totalAssetValue = valueResult.length > 0 ? valueResult[0].totalValue : 0;

    // Allocation percentage
    const allocationPercentage = totalAssets > 0 ? Math.round((assetsAllocated / totalAssets) * 100) : 0;

    // Pending maintenance
    let maintQuery = { status: { $in: ['Pending', 'Approved', 'Technician Assigned', 'In Progress'] } };
    if (isDeptHead) {
      const deptAssets = await Asset.find({ department: userDeptId }).select('_id');
      maintQuery.asset = { $in: deptAssets.map(a => a._id) };
    } else if (isEmployee) {
      maintQuery.raisedBy = userId;
    }
    const pendingMaintenance = await MaintenanceRequest.countDocuments(maintQuery);

    // Today's maintenance
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const maintenanceToday = await MaintenanceRequest.countDocuments({
      ...maintQuery,
      createdAt: { $gte: today, $lt: tomorrow },
      status: { $ne: 'Resolved' }
    });

    // Active bookings
    const bookingQuery = { status: { $in: ['Upcoming', 'Ongoing'] } };
    if (isDeptHead) {
      bookingQuery.department = userDeptId;
    } else if (isEmployee) {
      bookingQuery.bookedBy = userId;
    }
    const activeBookings = await Booking.countDocuments(bookingQuery);

    // Pending transfers
    const transferQuery = { status: 'Requested' };
    if (isDeptHead) {
      transferQuery.$or = [
        { fromDepartment: userDeptId },
        { toDepartment: userDeptId }
      ];
    } else if (isEmployee) {
      transferQuery.$or = [
        { requestedBy: userId },
        { requestedFor: userId }
      ];
    }
    const pendingTransfers = await TransferRequest.countDocuments(transferQuery);

    // Overdue returns
    const now = new Date();
    const returnQuery = { status: 'Active', expectedReturnDate: { $lt: now, $ne: null } };
    if (isDeptHead) {
      returnQuery.department = userDeptId;
    } else if (isEmployee) {
      returnQuery.allocatedTo = userId;
    }
    const overdueReturns = await Allocation.countDocuments(returnQuery);

    // Upcoming returns (next 7 days)
    const weekFromNow = new Date();
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    const upcomingQuery = {
      status: 'Active',
      expectedReturnDate: { $gte: now, $lte: weekFromNow }
    };
    if (isDeptHead) {
      upcomingQuery.department = userDeptId;
    } else if (isEmployee) {
      upcomingQuery.allocatedTo = userId;
    }
    const upcomingReturns = await Allocation.countDocuments(upcomingQuery);

    // Scheduled audits (Only visible to admin and asset manager, otherwise returns 0)
    const isAuthorizedForAudits = ['admin', 'asset_manager'].includes(req.user.role);
    const scheduledAudits = isAuthorizedForAudits ? await AuditCycle.countDocuments({ status: 'Active' }) : 0;
    const nextAudit = isAuthorizedForAudits ? await AuditCycle.findOne({ status: 'Active' }).sort({ startDate: 1 }).select('name startDate') : null;

    // Critical SLA items
    let criticalMaintQuery = { priority: 'Critical', status: { $nin: ['Resolved', 'Rejected'] } };
    if (isDeptHead) {
      const deptAssets = await Asset.find({ department: userDeptId }).select('_id');
      criticalMaintQuery.asset = { $in: deptAssets.map(a => a._id) };
    } else if (isEmployee) {
      criticalMaintQuery.raisedBy = userId;
    }
    const criticalMaintenance = await MaintenanceRequest.countDocuments(criticalMaintQuery);

    res.status(200).json({
      success: true,
      kpis: {
        totalAssets,
        assetsAvailable,
        assetsAllocated,
        underMaintenance,
        totalAssetValue,
        allocationPercentage,
        pendingMaintenance,
        maintenanceToday,
        activeBookings,
        pendingTransfers,
        overdueReturns,
        upcomingReturns,
        scheduledAudits,
        nextAudit,
        criticalMaintenance
      }
    });
  } catch (error) {
    console.error('Dashboard KPIs error:', error);
    res.status(500).json({ success: false, message: 'Error fetching dashboard KPIs' });
  }
};

// @desc    Get recent activities
// @route   GET /api/dashboard/recent-activities
exports.getRecentActivities = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const isDeptHead = req.user.role === 'department_head';
    const isEmployee = req.user.role === 'employee';
    const query = {};

    if (isDeptHead) {
      const deptUsers = await User.find({ department: req.user.department }).select('_id');
      query.user = { $in: deptUsers.map(u => u._id) };
    } else if (isEmployee) {
      query.user = req.user.id;
    }

    const activities = await ActivityLog.find(query)
      .populate('user', 'name email employeeId')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.status(200).json({ success: true, activities });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching activities' });
  }
};

// @desc    Get asset distribution by category
// @route   GET /api/dashboard/distribution
exports.getAssetDistribution = async (req, res) => {
  try {
    const isDeptHead = req.user.role === 'department_head';
    const isEmployee = req.user.role === 'employee';
    const matchQuery = { isActive: true };

    if (isDeptHead) {
      matchQuery.department = req.user.department;
    } else if (isEmployee) {
      matchQuery.currentHolder = req.user._id;
    }

    const distribution = await Asset.aggregate([
      { $match: matchQuery },
      { $lookup: { from: 'assetcategories', localField: 'category', foreignField: '_id', as: 'cat' } },
      { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
      { $group: { _id: '$cat.name', count: { $sum: 1 }, value: { $sum: '$acquisitionCost' } } },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({ success: true, distribution });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching distribution' });
  }
};

// @desc    Get maintenance trends
// @route   GET /api/dashboard/maintenance-trends
exports.getMaintenanceTrends = async (req, res) => {
  try {
    const { months = 9 } = req.query;
    const isDeptHead = req.user.role === 'department_head';
    const isEmployee = req.user.role === 'employee';
    
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(months));

    const matchQuery = { createdAt: { $gte: startDate } };
    if (isDeptHead) {
      const deptAssets = await Asset.find({ department: req.user.department }).select('_id');
      matchQuery.asset = { $in: deptAssets.map(a => a._id) };
    } else if (isEmployee) {
      matchQuery.raisedBy = req.user._id;
    }

    const scheduled = await MaintenanceRequest.aggregate([
      { $match: { ...matchQuery, priority: { $in: ['Low', 'Medium'] } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const unplanned = await MaintenanceRequest.aggregate([
      { $match: { ...matchQuery, priority: { $in: ['High', 'Critical'] } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({ success: true, trends: { scheduled, unplanned } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching trends' });
  }
};

// @desc    Get departmental resource utilization
// @route   GET /api/dashboard/utilization
exports.getDepartmentUtilization = async (req, res) => {
  try {
    const isDeptHead = req.user.role === 'department_head';
    const matchQuery = { isActive: true };

    if (isDeptHead) {
      matchQuery.department = req.user.department;
    }

    const utilization = await Asset.aggregate([
      { $match: matchQuery },
      { $lookup: { from: 'departments', localField: 'department', foreignField: '_id', as: 'dept' } },
      { $unwind: { path: '$dept', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$dept.name',
          total: { $sum: 1 },
          allocated: { $sum: { $cond: [{ $eq: ['$status', 'Allocated'] }, 1, 0] } },
          available: { $sum: { $cond: [{ $eq: ['$status', 'Available'] }, 1, 0] } }
        }
      },
      { $sort: { total: -1 } }
    ]);

    res.status(200).json({ success: true, utilization });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching utilization' });
  }
};
