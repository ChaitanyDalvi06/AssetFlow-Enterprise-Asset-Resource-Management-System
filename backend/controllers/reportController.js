const Asset = require('../models/Asset');
const Allocation = require('../models/Allocation');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const Booking = require('../models/Booking');
const Department = require('../models/Department');

// @desc    Get reports overview and analytics
// @route   GET /api/reports/analytics
exports.getAnalyticsReport = async (req, res) => {
  try {
    const isDeptHead = req.user.role === 'department_head';
    const userDeptId = req.user.department;

    // 1. Asset Utilization (Allocated vs Total active assets)
    const assetFilter = { isActive: true };
    if (isDeptHead) {
      assetFilter.department = userDeptId;
    }
    const totalAssets = await Asset.countDocuments(assetFilter);
    const allocatedAssets = await Asset.countDocuments({ ...assetFilter, status: 'Allocated' });
    const utilizationRate = totalAssets > 0 ? (allocatedAssets / totalAssets) * 100 : 0;

    // 2. Department-wise Allocation Summary
    const deptMatch = { isActive: true };
    if (isDeptHead) {
      deptMatch.department = userDeptId;
    }
    const deptSummary = await Asset.aggregate([
      { $match: deptMatch },
      {
        $group: {
          _id: '$department',
          total: { $sum: 1 },
          allocated: { $sum: { $cond: [{ $eq: ['$status', 'Allocated'] }, 1, 0] } },
          available: { $sum: { $cond: [{ $eq: ['$status', 'Available'] }, 1, 0] } },
          maintenance: { $sum: { $cond: [{ $eq: ['$status', 'Under Maintenance'] }, 1, 0] } }
        }
      },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'deptInfo'
        }
      },
      { $unwind: { path: '$deptInfo', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          departmentName: { $ifNull: ['$deptInfo.name', 'Unassigned'] },
          total: 1,
          allocated: 1,
          available: 1,
          maintenance: 1
        }
      }
    ]);

    // 3. Maintenance frequency by asset category (filter by dept if head)
    const maintMatch = {};
    if (isDeptHead) {
      const deptAssets = await Asset.find({ department: userDeptId }).select('_id');
      maintMatch.asset = { $in: deptAssets.map(a => a._id) };
    }
    const maintenanceByCategory = await MaintenanceRequest.aggregate([
      { $match: maintMatch },
      {
        $lookup: {
          from: 'assets',
          localField: 'asset',
          foreignField: '_id',
          as: 'assetInfo'
        }
      },
      { $unwind: '$assetInfo' },
      {
        $group: {
          _id: '$assetInfo.category',
          count: { $sum: 1 },
          totalCost: { $sum: { $ifNull: ['$actualCost', 0] } }
        }
      },
      {
        $lookup: {
          from: 'assetcategories',
          localField: '_id',
          foreignField: '_id',
          as: 'catInfo'
        }
      },
      { $unwind: '$catInfo' },
      {
        $project: {
          categoryName: '$catInfo.name',
          count: 1,
          totalCost: 1
        }
      }
    ]);

    // 4. Resource booking heatmap (peak usage windows by hour/day)
    const bookingMatch = { status: { $ne: 'Cancelled' } };
    if (isDeptHead) {
      bookingMatch.department = userDeptId;
    }
    const bookingHeatmap = await Booking.aggregate([
      { $match: bookingMatch },
      {
        $project: {
          dayOfWeek: { $dayOfWeek: '$startTime' },
          hourOfDay: { $hour: '$startTime' }
        }
      },
      {
        $group: {
          _id: { day: '$dayOfWeek', hour: '$hourOfDay' },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          day: '$_id.day',
          hour: '$_id.hour',
          count: 1,
          _id: 0
        }
      }
    ]);

    // 5. Assets due for retirement or nearing retirement (acquisition cost/date or condition is Poor)
    const retirementQuery = {
      isActive: true,
      $or: [
        { condition: 'Poor' },
        { acquisitionDate: { $lt: new Date(Date.now() - 5 * 365 * 24 * 60 * 60 * 1000) } } // older than 5 years
      ]
    };
    if (isDeptHead) {
      retirementQuery.department = userDeptId;
    }
    const nearingRetirement = await Asset.find(retirementQuery)
      .populate('category', 'name')
      .populate('department', 'name')
      .limit(10);

    res.status(200).json({
      success: true,
      report: {
        utilizationRate,
        deptSummary,
        maintenanceByCategory,
        bookingHeatmap,
        nearingRetirement
      }
    });
  } catch (error) {
    console.error('Reports error:', error);
    res.status(500).json({ success: false, message: 'Error generating analytics report' });
  }
};
