import express from 'express';
import {
  createBooking,
  getMyBookings,
  getAllBookings,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.post('/', createBooking);
router.get('/my', getMyBookings);
router.get('/all', adminOnly, getAllBookings);
router.patch('/:id/status', updateBookingStatus);

export default router;
