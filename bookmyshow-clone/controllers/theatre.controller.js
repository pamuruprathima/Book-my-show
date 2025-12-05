const { Op } = require('sequelize');
const Theatre = require('../models/theatre.model');

// Create Theatre
exports.createTheatre = async (req, res) => {
  try {
    const { name, location, address, screens, contact_number, email, amenities } = req.body;

    if (!name || !location || !screens) {
      return res.status(400).json({ message: 'Name, location, and screens are required' });
    }

    const theatre = await Theatre.create({
      name,
      location,
      address,
      screens,
      contact_number,
      email,
      amenities,
      created_at: new Date(),
      updated_at: new Date(),
    });

    res.status(201).json(theatre);
  } catch (error) {
    console.error('Error creating theatre:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// Get all theatres
exports.getAllTheatres = async (req, res) => {
  try {
    const theatres = await Theatre.findAll();
    res.json(theatres);
  } catch (error) {
    console.error('Error fetching theatres:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get theatre by ID
exports.getTheatreById = async (req, res) => {
  try {
    const theatre = await Theatre.findByPk(req.params.id);
    if (!theatre) return res.status(404).json({ message: 'Theatre not found' });
    res.json(theatre);
  } catch (error) {
    console.error('Error fetching theatre by ID:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update theatre
exports.updateTheatre = async (req, res) => {
  try {
    const theatre = await Theatre.findByPk(req.params.id);
    if (!theatre) return res.status(404).json({ message: 'Theatre not found' });

    await theatre.update({
      ...req.body,
      updated_at: new Date(),
    });

    res.json({ message: 'Theatre updated successfully', theatre });
  } catch (error) {
    console.error('Error updating theatre:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete theatre
exports.deleteTheatre = async (req, res) => {
  try {
    const theatre = await Theatre.findByPk(req.params.id);
    if (!theatre) return res.status(404).json({ message: 'Theatre not found' });

    await theatre.destroy();
    res.json({ message: 'Theatre deleted successfully' });
  } catch (error) {
    console.error('Error deleting theatre:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Search theatres by name or location
exports.searchTheatres = async (req, res) => {
  try {
    const { name, location } = req.query;
    if (!name && !location) {
      return res.status(400).json({ message: 'Provide name or location to search' });
    }

    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (location) where.location = { [Op.iLike]: `%${location}%` };

    const theatres = await Theatre.findAll({ where });
    res.json(theatres);
  } catch (error) {
    console.error("Error in searchTheatres:", error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get theatres by location
exports.getTheatresByLocation = async (req, res) => {
  try {
    const { location } = req.params;
    const theatres = await Theatre.findAll({
      where: { location: { [Op.iLike]: location } }
    });
    res.json(theatres);
  } catch (error) {
    console.error("Error in getTheatresByLocation:", error);
    res.status(500).json({ message: 'Internal server error' });
  }
};


