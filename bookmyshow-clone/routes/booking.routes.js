const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const Booking = require('../models/booking.model');
const User = require('../models/user.model');
const Movie = require('../models/movie.model');
const Theatre = require('../models/theatre.model');
const Show = require('../models/show.model');
const Seat = require('../models/seat.model');

// ------------------------ FRONTEND ROUTES ------------------------

// 1) Select show page
router.get('/select-show', async (req, res) => {
  const movieId = parseInt(req.query.movieId, 10);
  if (isNaN(movieId)) return res.status(400).send('Invalid Movie ID');

  try {
    const movie = await Movie.findByPk(movieId);
    if (!movie) return res.status(404).send('Movie not found');

    const shows = await Show.findAll({
      where: { movie_id: movieId },
      include: [{ model: Theatre, as: 'theatre' }]
    });

    res.render('select-show', {
      movie: movie.get({ plain: true }),
      shows: shows.map(s => s.get({ plain: true }))
    });
  } catch (err) {
    console.error('❌ Error in /select-show:', err);
    res.status(500).send('Internal server error');
  }
});

// 2) Select seats page
router.get('/select-seats', async (req, res) => {
  const showId = parseInt(req.query.showId, 10);
  if (isNaN(showId)) return res.status(400).send('Invalid show ID');

  try {
    const showRecord = await Show.findByPk(showId, {
      include: [{ model: Theatre, as: 'theatre' }]
    });
    if (!showRecord) return res.status(404).send('Show not found');

    const show = showRecord.get({ plain: true });

    // Fetch seats for this theatre
    const seatRecords = await Seat.findAll({
      where: { theatre_id: show.theatre_id },
      order: [['id', 'ASC']]
    });

    const seats = seatRecords.map(s => {
      const seat = s.get({ plain: true });
      return {
        id: seat.id,
        seat_number: seat.seat_number || `S${seat.id}`,
        status: seat.status ? seat.status.toLowerCase() : 'available',
        price: seat.price || show.price || 0
      };
    });

    console.log(`🎟️ Fetched ${seats.length} seats for show ID ${showId}`);

    res.render('select-seats', { show, seats });
  } catch (err) {
    console.error('❌ Error in /select-seats:', err);
    res.status(500).send('Internal server error');
  }
});


// Ticket page route
// Ticket page
// Ticket page route
router.get('/ticket/:id', async (req, res) => {
  try {
    const bookingId = req.params.id;

    // Call controller to fetch booking
    const booking = await Booking.findByPk(bookingId, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        {
          model: Show,
          as: 'show',
          attributes: ['id', 'show_date', 'show_time', 'price'],
          include: [
            { model: Movie, as: 'movie', attributes: ['id', 'title'] } // fetch movie title
          ]
        }
      ]
    });

    if (!booking) return res.status(404).send('Booking not found');

    // Render ticket view
    res.render('ticket', { booking: booking.get({ plain: true }) });
  } catch (err) {
    console.error('❌ Error fetching ticket:', err);
    res.status(500).send('Internal server error');
  }
});



// ------------------------ API ROUTES ------------------------

// Create booking
router.post('/', bookingController.createBooking);

// Get all bookings
router.get('/', bookingController.getAllBookings);

// Get booking by ID
router.get('/:id', bookingController.getBookingById);

// Update booking
router.put('/:id', bookingController.updateBooking);

// Delete booking
router.delete('/:id', bookingController.deleteBooking);

module.exports = router;
