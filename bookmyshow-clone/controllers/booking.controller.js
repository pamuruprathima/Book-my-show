const Booking = require('../models/booking.model');
const User = require('../models/user.model');
const Show = require('../models/show.model');
const Movie = require('../models/movie.model');
const Theatre = require('../models/theatre.model');
const Seat = require('../models/seat.model');
const Payment = require('../models/payment.model'); // if you have payment table



// Create booking
// Create booking
exports.createBooking = async (req, res) => {
  try {
    const { showId, seatIds, totalAmount, paymentMethod } = req.body;

    if (!showId || !seatIds || !Array.isArray(seatIds)) {
      return res.status(400).json({ success: false, message: 'Show ID and seatIds array are required.' });
    }

    // Validate seats
    const seats = await Seat.findAll({ where: { id: seatIds } });
    if (seats.length !== seatIds.length) {
      return res.status(400).json({ success: false, message: 'Some seats are invalid.' });
    }

    const alreadyBooked = seats.filter(s => s.status === 'booked');
    if (alreadyBooked.length > 0) {
      return res.status(400).json({ success: false, message: 'Some seats are already booked.' });
    }

    // Mark seats as booked
    await Seat.update({ status: 'booked' }, { where: { id: seatIds } });

    // Create booking
    const booking = await Booking.create({
      user_id: 1, // demo user
      show_id: showId,
      seat_ids: seatIds,
      total_amount: totalAmount,
      status: 'confirmed',
      created_at: new Date(),
      updated_at: new Date()
    });

    // Create payment
    const payment = await Payment.create({
      user_id: 1,
      booking_id: booking.id,
      amount: totalAmount,
      payment_method: paymentMethod || 'N/A',
      payment_status: 'completed',
      created_at: new Date(),
      updated_at: new Date()
    });

    // Fetch seat numbers to send to frontend
    const bookedSeats = await Seat.findAll({ where: { id: seatIds } });

    // Fetch full booking with show, movie, theatre details
    const bookingWithDetails = await Booking.findByPk(booking.id, {
      include: [
        {
          model: Show,
          as: 'show',
          include: [
            { model: Movie, as: 'movie', attributes: ['id', 'title'] },
            { model: Theatre, as: 'theatre', attributes: ['id', 'name', 'location', 'address'] }
          ]
        }
      ]
    });

    // Respond to frontend
    res.json({
      success: true,
      message: 'Booking successful.',
      booking: bookingWithDetails,
      payment,
      seats: bookedSeats.map(s => ({ id: s.id, seat_number: s.seat_number }))
    });

  } catch (err) {
    console.error('Booking creation error:', err);
    res.status(500).json({ success: false, message: 'Internal server error', error: err.message });
  }
};
// Get booking by ID
exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        {
          model: Show,
          as: 'show',
          include: [
            { model: Movie, as: 'movie', attributes: ['id', 'title'] },
            { model: Theatre, as: 'theatre', attributes: ['id', 'name', 'address'] }
          ]
        }
      ]
    });

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    // Fetch seat numbers
    const bookedSeats = await Seat.findAll({ where: { id: booking.seat_ids } });

    // Fetch payment
    const payment = await Payment.findOne({ where: { booking_id: booking.id } });

    res.json({
      success: true,
      booking,
      seats: bookedSeats.map(s => ({ id: s.id, seat_number: s.seat_number })),
      payment
    });

  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

// Get all bookings
exports.getAllBookings = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const bookings = await Booking.findAndCountAll({
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Show, as: 'show', attributes: ['id', 'show_date', 'show_time', 'price'] }
      ],
      order: [['booking_date', 'DESC']],
      limit,
      offset
    });

    res.json({
      totalItems: bookings.count,
      totalPages: Math.ceil(bookings.count / limit),
      currentPage: page,
      data: bookings.rows
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};


// Update booking
exports.updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    await booking.update({ ...req.body, updated_at: new Date() });
    res.json({ success: true, message: 'Booking updated successfully', booking });
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

// Delete booking
exports.deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    await booking.destroy();
    res.json({ success: true, message: 'Booking deleted successfully' });
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};
