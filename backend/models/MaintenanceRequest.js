const mongoose = require('mongoose');

const maintenanceRequestSchema = new mongoose.Schema({
  asset: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Asset',
    required: true
  },
  raisedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  description: {
    type: String,
    required: [true, 'Please describe the issue'],
    trim: true
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  attachments: [{ type: String }],
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'Technician Assigned', 'In Progress', 'Resolved'],
    default: 'Pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedTechnician: {
    type: String,
    trim: true
  },
  resolutionNotes: {
    type: String,
    trim: true
  },
  resolvedDate: {
    type: Date
  },
  rejectionReason: {
    type: String,
    trim: true
  },
  estimatedCost: {
    type: Number,
    min: 0
  },
  actualCost: {
    type: Number,
    min: 0
  }
}, {
  timestamps: true
});

maintenanceRequestSchema.index({ asset: 1, status: 1 });
maintenanceRequestSchema.index({ status: 1, priority: 1 });
maintenanceRequestSchema.index({ raisedBy: 1 });

module.exports = mongoose.model('MaintenanceRequest', maintenanceRequestSchema);
