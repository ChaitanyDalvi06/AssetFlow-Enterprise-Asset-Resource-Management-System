const express = require('express');
const router = express.Router();
const {
  allocateAsset,
  getAllocations,
  returnAsset,
  createTransfer,
  getTransfers,
  approveTransfer
} = require('../controllers/allocationController');
const { protect, authorize, authorizeDepartment } = require('../middleware/auth');

router.use(protect);

// Transfers routes
router.route('/transfers')
  .get(getTransfers)
  .post(createTransfer);

router.put('/transfers/:id/approve', authorize('asset_manager', 'department_head'), authorizeDepartment('TransferRequest', 'id'), approveTransfer);

// Allocations routes
router.route('/')
  .get(getAllocations)
  .post(authorize('asset_manager'), allocateAsset); // Only Asset Manager allocates

router.put('/:id/return', authorize('asset_manager'), returnAsset); // Only Asset Manager accepts returns

module.exports = router;
