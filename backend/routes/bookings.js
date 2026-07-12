const express = require('express');
const router = express.Router();
const {
  getBookings,
  createBooking,
  cancelBooking,
  getBookableResources
} = require('../controllers/bookingController');
const { protect, authorizeDepartment } = require('../middleware/auth');

router.use(protect);

router.get('/resources', getBookableResources);

router.route('/')
  .get(getBookings)
  .post(createBooking);

router.put('/:id/cancel', authorizeDepartment('Booking', 'id'), cancelBooking);

module.exports = router;
