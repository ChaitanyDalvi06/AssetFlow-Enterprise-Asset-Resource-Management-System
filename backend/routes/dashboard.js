const express = require('express');
const router = express.Router();
const {
  getDashboardKPIs,
  getRecentActivities,
  getAssetDistribution,
  getMaintenanceTrends,
  getDepartmentUtilization
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/kpis', getDashboardKPIs);
router.get('/recent-activities', getRecentActivities);
router.get('/distribution', getAssetDistribution);
router.get('/maintenance-trends', getMaintenanceTrends);
router.get('/utilization', getDepartmentUtilization);

module.exports = router;
