const express = require('express');
const router = express.Router();
const {
  getAuditCycles,
  createAuditCycle,
  verifyAsset,
  closeAuditCycle,
  toggleAuditStatus,
  getDiscrepancyReport
} = require('../controllers/auditController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(authorize('admin', 'asset_manager'), getAuditCycles)
  .post(authorize('admin'), createAuditCycle); // Only Admin creates audit cycles

router.put('/:id/verify', authorize('admin', 'asset_manager'), verifyAsset); // Admin & Asset Manager can verify/resolve
router.put('/:id/close', authorize('admin'), closeAuditCycle); // Only Admin can close audit cycle
router.put('/:id/toggle', authorize('admin'), toggleAuditStatus); // Only Admin can toggle status
router.get('/:id/report', authorize('admin', 'asset_manager'), getDiscrepancyReport); // Only Admin and Asset Manager view reports

module.exports = router;
