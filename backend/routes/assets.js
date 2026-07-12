const express = require('express');
const router = express.Router();
const {
  getAssets,
  getAssetById,
  createAsset,
  updateAsset,
  deleteAsset,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/assetController');
const { protect, authorize, authorizeDepartment } = require('../middleware/auth');

router.use(protect);

// Asset Categories routes (Admin & Asset Manager can do Categories CRUD)
router.route('/categories')
  .get(getCategories)
  .post(authorize('admin', 'asset_manager'), createCategory);

router.route('/categories/:id')
  .put(authorize('admin', 'asset_manager'), updateCategory)
  .delete(authorize('admin', 'asset_manager'), deleteCategory);

// Assets routes
router.route('/')
  .get(getAssets)
  .post(authorize('asset_manager'), createAsset); // Only Asset Manager can register assets

router.route('/:id')
  .get(authorizeDepartment('Asset', 'id'), getAssetById) // Scoped check
  .put(authorize('asset_manager'), updateAsset)
  .delete(authorize('asset_manager'), deleteAsset);

module.exports = router;
