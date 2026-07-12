const express = require('express');
const router = express.Router();
const { getAnalyticsReport } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/analytics', authorize('admin', 'asset_manager', 'department_head'), getAnalyticsReport);

module.exports = router;
