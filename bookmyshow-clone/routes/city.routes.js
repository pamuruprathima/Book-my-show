const express = require('express');
const router = express.Router();
const cityController = require('../controllers/city.controller');
const City = require('../models/city.model');
// CRUD routes
router.post('/', cityController.createCity);        // Create city
router.get('/', cityController.getAllCities);      // Get all cities
router.get('/:id', cityController.getCityById);    // Get city by ID
router.put('/:id', cityController.updateCity);     // Update city
router.delete('/:id', cityController.deleteCity);  // Delete city


// Render cities page dynamically

module.exports = router;
