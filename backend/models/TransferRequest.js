const mongoose = require('mongoose');

const transferRequestSchema = new mongoose.Schema({
  asset: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Asset',
    required: true
  },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  requestedFor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fromDepartment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  },
  toDepartment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  },
  justification: {
    type: String,
    required: [true, 'Please provide a business justification'],
    trim: true
  },
  expectedReturnDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['Requested', 'Approved', 'Rejected', 'Completed'],
    default: 'Requested'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvalDate: {
    type: Date
  },
  rejectionReason: {
    type: String,
    trim: true
  },
  completedDate: {
    type: Date
  }
}, {
  timestamps: true
});

transferRequestSchema.index({ asset: 1, status: 1 });
transferRequestSchema.index({ requestedBy: 1 });
transferRequestSchema.index({ status: 1 });

module.exports = mongoose.model('TransferRequest', transferRequestSchema);
