const express = require('express');
const router = express.Router();
const {
  getRequests,
  createRequest,
  updateStatus
} = require('../controllers/maintenanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getRequests)
  .post(createRequest);

router.put('/:id/status', authorize('asset_manager'), updateStatus);

module.exports = router;
