const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide an asset name'],
    trim: true
  },
  assetTag: {
    type: String,
    unique: true,
    trim: true
  },
  serialNumber: {
    type: String,
    trim: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AssetCategory',
    required: [true, 'Please select a category']
  },
  description: {
    type: String,
    trim: true
  },
  acquisitionDate: {
    type: Date,
    default: Date.now
  },
  acquisitionCost: {
    type: Number,
    min: 0,
    default: 0
  },
  condition: {
    type: String,
    enum: ['Excellent', 'Good', 'Fair', 'Poor'],
    default: 'Good'
  },
  location: {
    type: String,
    trim: true
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  },
  currentHolder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['Available', 'Allocated', 'Reserved', 'Under Maintenance', 'Lost', 'Retired', 'Disposed'],
    default: 'Available'
  },
  isBookable: {
    type: Boolean,
    default: false
  },
  photos: [{ type: String }],
  documents: [{ type: String }],
  customFieldValues: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  lastAuditDate: {
    type: Date
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Auto-generate assetTag
assetSchema.pre('save', async function(next) {
  if (!this.assetTag) {
    const count = await this.constructor.countDocuments();
    const year = new Date().getFullYear();
    this.assetTag = `AST-${year}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Text index for searching
assetSchema.index({ name: 'text', assetTag: 'text', serialNumber: 'text', description: 'text' });
assetSchema.index({ status: 1, category: 1 });
assetSchema.index({ department: 1 });

module.exports = mongoose.model('Asset', assetSchema);
