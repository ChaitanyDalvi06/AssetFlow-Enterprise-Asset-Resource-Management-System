const mongoose = require('mongoose');

const auditAssetSchema = new mongoose.Schema({
  asset: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Asset',
    required: true
  },
  expectedLocation: {
    type: String,
    trim: true
  },
  verificationStatus: {
    type: String,
    enum: ['Pending', 'Verified', 'Missing', 'Damaged'],
    default: 'Pending'
  },
  notes: {
    type: String,
    trim: true
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: {
    type: Date
  }
});

const auditCycleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide an audit cycle name'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  scope: {
    type: String,
    enum: ['department', 'location', 'organization'],
    required: true
  },
  scopeTarget: {
    type: String,
    trim: true
  },
  scopeDepartment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  auditors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  assets: [auditAssetSchema],
  status: {
    type: String,
    enum: ['Active', 'Paused', 'Completed'],
    default: 'Active'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  completedDate: {
    type: Date
  }
}, {
  timestamps: true
});

// Virtual for progress stats
auditCycleSchema.virtual('progress').get(function() {
  if (!this.assets || this.assets.length === 0) return { total: 0, verified: 0, discrepancies: 0, percentage: 0 };
  const total = this.assets.length;
  const verified = this.assets.filter(a => a.verificationStatus === 'Verified').length;
  const discrepancies = this.assets.filter(a => ['Missing', 'Damaged'].includes(a.verificationStatus)).length;
  const checked = verified + discrepancies;
  return {
    total,
    verified,
    discrepancies,
    pending: total - checked,
    percentage: total > 0 ? Math.round((checked / total) * 100 * 10) / 10 : 0
  };
});

auditCycleSchema.set('toJSON', { virtuals: true });
auditCycleSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('AuditCycle', auditCycleSchema);
