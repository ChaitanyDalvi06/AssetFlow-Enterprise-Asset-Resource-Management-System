const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: [
      'asset_assigned', 'asset_returned',
      'maintenance_approved', 'maintenance_rejected', 'maintenance_resolved',
      'booking_confirmed', 'booking_cancelled', 'booking_reminder',
      'transfer_approved', 'transfer_rejected', 'transfer_requested',
      'overdue_return',
      'audit_discrepancy', 'audit_assigned',
      'role_promoted',
      'general'
    ],
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  relatedEntityType: {
    type: String,
    enum: ['Asset', 'Allocation', 'TransferRequest', 'Booking', 'MaintenanceRequest', 'AuditCycle', 'User']
  },
  relatedEntityId: {
    type: mongoose.Schema.Types.ObjectId
  },
  isRead: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
