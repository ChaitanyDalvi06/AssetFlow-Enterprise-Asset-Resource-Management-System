const mongoose = require('mongoose');

const assetCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a category name'],
    unique: true,
    trim: true
  },
  code: {
    type: String,
    required: [true, 'Please provide a category code'],
    unique: true,
    uppercase: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  customFields: [{
    fieldName: { type: String, required: true },
    fieldType: { type: String, enum: ['text', 'number', 'date', 'boolean'], default: 'text' },
    isRequired: { type: Boolean, default: false }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('AssetCategory', assetCategorySchema);
