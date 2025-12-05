const City = require('../models/city.model');

// Create a new city
exports.createCity = async (req, res) => {
  try {
    const { name, icon } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'City name is required' });
    }

    const city = await City.create({ name, icon });
    res.status(201).json(city);
  } catch (error) {
    console.error('Error creating city:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// Get all cities
exports.getAllCities = async (req, res) => {
  try {
    const cities = await City.findAll({ order: [['name', 'ASC']] });
    res.json(cities);
  } catch (error) {
    console.error('Error fetching cities:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// Get city by ID
exports.getCityById = async (req, res) => {
  try {
    const city = await City.findByPk(req.params.id);
    if (!city) return res.status(404).json({ message: 'City not found' });
    res.json(city);
  } catch (error) {
    console.error('Error fetching city:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// Update city
exports.updateCity = async (req, res) => {
  try {
    const city = await City.findByPk(req.params.id);
    if (!city) return res.status(404).json({ message: 'City not found' });

    const { name, icon } = req.body;
    city.name = name || city.name;
    city.icon = icon || city.icon;
    city.updated_at = new Date();

    await city.save();
    res.json({ message: 'City updated successfully', city });
  } catch (error) {
    console.error('Error updating city:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// Delete city
exports.deleteCity = async (req, res) => {
  try {
    const city = await City.findByPk(req.params.id);
    if (!city) return res.status(404).json({ message: 'City not found' });

    await city.destroy();
    res.json({ message: 'City deleted successfully' });
  } catch (error) {
    console.error('Error deleting city:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};
