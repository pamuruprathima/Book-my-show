const express = require('express');
const router = express.Router();
const showController = require('../controllers/show.controller');
const { authenticateAdmin } = require('../middlewares/auth.middleware');
// CRUD
router.post('/', showController.createShow);           // Create single or multiple shows
router.get('/', showController.getAllShows);           // Get all shows
router.get('/:id', showController.getShowById);    // Get show by ID
router.put('/:id', showController.updateShow);   
router.delete('/:id', showController.deleteShow);
// Get shows by city and movie
router.get('/by-city', showController.getShowsByCityAndMovie);


router.get('/movie/:movie_id', showController.getShowsByMovie);       // Shows by movie
// Get shows by theatre
router.get('/theatre/:theatre_id', showController.getShowsByTheatre);
module.exports = router;
