const Booking = require('../models/Booking');
const Asset = require('../models/Asset');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');

// @desc    Get bookings
// @route   GET /api/bookings
exports.getBookings = async (req, res) => {
  try {
    const { asset, status, startDate, endDate, page = 1, limit = 50 } = req.query;
    const query = {};
    if (asset) query.asset = asset;
    if (status) query.status = status;
    if (startDate && endDate) {
      query.startTime = { $gte: new Date(startDate) };
      query.endTime = { $lte: new Date(endDate) };
    }

    // Enforce role-based query scoping
    if (req.user.role === 'department_head') {
      query.department = req.user.department;
    } else if (req.user.role === 'employee') {
      query.bookedBy = req.user.id;
    }

    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate('asset', 'name assetTag location')
      .populate('bookedBy', 'name email employeeId')
      .populate('department', 'name')
      .sort({ startTime: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // Auto-update statuses
    const now = new Date();
    for (const booking of bookings) {
      if (booking.status === 'Upcoming' && booking.startTime <= now && booking.endTime > now) {
        booking.status = 'Ongoing';
        await Booking.findByIdAndUpdate(booking._id, { status: 'Ongoing' });
      } else if (['Upcoming', 'Ongoing'].includes(booking.status) && booking.endTime <= now) {
        booking.status = 'Completed';
        await Booking.findByIdAndUpdate(booking._id, { status: 'Completed' });
      }
    }

    res.status(200).json({ success: true, bookings, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching bookings' });
  }
};

// @desc    Create booking with overlap validation
// @route   POST /api/bookings
exports.createBooking = async (req, res) => {
  try {
    const { assetId, startTime, endTime, purpose, department } = req.body;

    const asset = await Asset.findById(assetId);
    if (!asset) return res.status(404).json({ success: false, message: 'Asset not found' });
    if (!asset.isBookable) return res.status(400).json({ success: false, message: 'This asset is not bookable' });

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start >= end) return res.status(400).json({ success: false, message: 'End time must be after start time' });

    // Overlap validation: reject if any existing booking overlaps
    const overlap = await Booking.findOne({
      asset: assetId,
      status: { $in: ['Upcoming', 'Ongoing'] },
      $or: [
        { startTime: { $lt: end }, endTime: { $gt: start } }
      ]
    });

    if (overlap) {
      return res.status(400).json({
        success: false,
        message: 'Time slot overlaps with an existing booking',
        conflict: {
          existingBooking: {
            startTime: overlap.startTime,
            endTime: overlap.endTime,
            bookedBy: overlap.bookedBy
          }
        }
      });
    }

    const booking = await Booking.create({
      asset: assetId,
      bookedBy: req.user.id,
      department,
      startTime: start,
      endTime: end,
      purpose
    });

    await ActivityLog.create({
      user: req.user.id,
      action: 'Resource Booked',
      entityType: 'Booking',
      entityId: booking._id,
      details: `${asset.name} booked from ${start.toISOString()} to ${end.toISOString()}`
    });

    await Notification.create({
      user: req.user.id,
      type: 'booking_confirmed',
      title: 'Booking Confirmed',
      message: `Your booking for ${asset.name} has been confirmed`,
      relatedEntityType: 'Booking',
      relatedEntityId: booking._id
    });

    const populated = await Booking.findById(booking._id)
      .populate('asset', 'name assetTag location')
      .populate('bookedBy', 'name email');

    res.status(201).json({ success: true, booking: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Error creating booking' });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
exports.cancelBooking = async (req, res) => {
  try {
    const { cancelReason } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (['Completed', 'Cancelled'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Cannot cancel this booking' });
    }

    booking.status = 'Cancelled';
    booking.cancelReason = cancelReason;
    await booking.save();

    await Notification.create({
      user: booking.bookedBy,
      type: 'booking_cancelled',
      title: 'Booking Cancelled',
      message: `Your booking has been cancelled`,
      relatedEntityType: 'Booking',
      relatedEntityId: booking._id
    });

    res.status(200).json({ success: true, message: 'Booking cancelled', booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error cancelling booking' });
  }
};

// @desc    Get bookable assets
// @route   GET /api/bookings/resources
exports.getBookableResources = async (req, res) => {
  try {
    const resources = await Asset.find({ isBookable: true, isActive: true, status: { $ne: 'Disposed' } })
      .populate('category', 'name')
      .select('name assetTag location category');
    res.status(200).json({ success: true, resources });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching resources' });
  }
};
