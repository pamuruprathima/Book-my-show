const express = require('express');
const router = express.Router();
const theatreController = require('../controllers/theatre.controller');

// CRUD routes
router.post('/', theatreController.createTheatre);
router.get('/', theatreController.getAllTheatres);
router.get('/search', theatreController.searchTheatres);
router.get('/location/:location', theatreController.getTheatresByLocation);
router.get('/:id', theatreController.getTheatreById);
router.put('/:id', theatreController.updateTheatre);
router.delete('/:id', theatreController.deleteTheatre);

module.exports = router;
