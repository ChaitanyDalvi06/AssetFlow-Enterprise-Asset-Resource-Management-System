const mongoose = require('mongoose');

const allocationSchema = new mongoose.Schema({
  asset: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Asset',
    required: true
  },
  allocatedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  allocatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  },
  expectedReturnDate: {
    type: Date
  },
  actualReturnDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['Active', 'Returned', 'Overdue', 'Transferred'],
    default: 'Active'
  },
  conditionAtCheckout: {
    type: String,
    enum: ['Excellent', 'Good', 'Fair', 'Poor'],
    default: 'Good'
  },
  conditionAtReturn: {
    type: String,
    enum: ['Excellent', 'Good', 'Fair', 'Poor']
  },
  returnNotes: {
    type: String,
    trim: true
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Index for quick lookups
allocationSchema.index({ asset: 1, status: 1 });
allocationSchema.index({ allocatedTo: 1, status: 1 });
allocationSchema.index({ expectedReturnDate: 1, status: 1 });

module.exports = mongoose.model('Allocation', allocationSchema);
