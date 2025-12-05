const express = require('express');
const router = express.Router();
const seatController = require('../controllers/seat.controller');

// CRUD routes
router.post('/', seatController.createSeat);
router.get('/', seatController.getAllSeats);
router.get('/:id', seatController.getSeatById);
router.put('/:id', seatController.updateSeat);
router.delete('/:id', seatController.deleteSeat);

// Get seats by show
router.get('/show/:showId', seatController.getSeatsByShow);

// Book seats for a show
router.post('/show/:showId/book', seatController.bookSeatsForShow);

module.exports = router;
