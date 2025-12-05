const { Op } = require('sequelize');
const Seat = require('../models/seat.model');
const Show = require('../models/show.model');

// -------------------------
// CRUD Operations
// -------------------------
exports.createSeat = async (req, res) => {
  try {
    const data = req.body;

    if (Array.isArray(data)) {
      if (data.length === 0)
        return res.status(400).json({ message: 'Provide at least one seat to create' });

      const seatsWithTimestamps = data.map(seat => ({
        ...seat,
        created_at: new Date(),
        updated_at: new Date()
      }));

      const createdSeats = await Seat.bulkCreate(seatsWithTimestamps);
      return res.status(201).json({ message: 'Seats created successfully', data: createdSeats });
    } else {
      const { show_id, seat_number, seat_type, price } = data;

      if (!show_id || !seat_number)
        return res.status(400).json({ message: 'show_id and seat_number are required' });

      const seat = await Seat.create({
        show_id, seat_number, seat_type, price,
        created_at: new Date(),
        updated_at: new Date()
      });

      return res.status(201).json(seat);
    }
  } catch (error) {
    console.error('Error creating seat:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

exports.getAllSeats = async (req, res) => {
  try {
    const seats = await Seat.findAll({
      order: [['id', 'ASC']]
    });
    res.json({ count: seats.length, data: seats });
  } catch (error) {
    console.error('Error fetching seats:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

exports.getSeatById = async (req, res) => {
  try {
    const seat = await Seat.findByPk(req.params.id);
    if (!seat) return res.status(404).json({ message: 'Seat not found' });
    res.json(seat);
  } catch (error) {
    console.error('Error fetching seat:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

exports.updateSeat = async (req, res) => {
  try {
    const seat = await Seat.findByPk(req.params.id);
    if (!seat) return res.status(404).json({ message: 'Seat not found' });

    await seat.update({ ...req.body, updated_at: new Date() });
    res.json({ message: 'Seat updated successfully', seat });
  } catch (error) {
    console.error('Error updating seat:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

exports.deleteSeat = async (req, res) => {
  try {
    const seat = await Seat.findByPk(req.params.id);
    if (!seat) return res.status(404).json({ message: 'Seat not found' });

    await seat.destroy();
    res.json({ message: 'Seat deleted successfully' });
  } catch (error) {
    console.error('Error deleting seat:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// -------------------------
// Get seats by show
// -------------------------
exports.getSeatsByShow = async (req, res) => {
  try {
    const showId = req.params.showId;
    const seats = await Seat.findAll({
      where: { show_id: showId },
      order: [['seat_number', 'ASC']],
    });
    res.json({ count: seats.length, data: seats });
  } catch (err) {
    console.error('Error fetching seats for show:', err);
    res.status(500).json({ message: 'Internal server error', error: err.message });
  }
};

// -------------------------
// Book seats for a show
// -------------------------
exports.bookSeatsForShow = async (req, res) => {
  try {
    const { showId } = req.params;
    const { selectedSeats } = req.body;

    if (!selectedSeats || selectedSeats.length === 0) {
      return res.status(400).json({ message: 'No seats selected for booking.' });
    }

    // Fetch seats for this show
    const seats = await Seat.findAll({
      where: {
        show_id: showId,
        seat_number: { [Op.in]: selectedSeats }
      }
    });

    if (seats.length === 0) {
      return res.status(404).json({ message: 'No matching seats found.' });
    }

    const alreadyBooked = seats.filter(s => s.status === 'booked');
    if (alreadyBooked.length > 0) {
      return res.status(400).json({
        message: `Some seats are already booked: ${alreadyBooked.map(s => s.seat_number).join(', ')}`,
      });
    }

    // Mark as booked
    await Promise.all(seats.map(s => s.update({ status: 'booked', updated_at: new Date() })));

    res.status(200).json({
      message: 'Seats booked successfully!',
      bookedSeats: selectedSeats
    });

  } catch (err) {
    console.error('Error booking seats:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
  }
};
