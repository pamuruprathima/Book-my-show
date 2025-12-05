const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movie.controller');
const Theatre = require('../models/theatre.model');
const Show = require('../models/show.model');
const Movie = require('../models/movie.model');

// Add admin authentication middleware
const { authenticateAdmin } = require('../middlewares/auth.middleware');

// ------------------------ SEARCH / FILTER ------------------------

// Get movies by city (API)
router.get('/by-city', movieController.getMoviesByCity);

// Search movies by title or genre
router.get('/search', movieController.searchMovies);

// Filter movies by duration range
router.get('/filter', movieController.filterByDuration);

// Get movies by language
router.get('/language/:language', movieController.getMoviesByLanguage);

// ------------------------ MOVIE CRUD ------------------------

// Create a single or multiple movies (Admin only)
router.post('/', authenticateAdmin, movieController.createMovie);

// Get all movies (with pagination & sorting)
router.get('/', movieController.getAllMovies);
// ✅ Add this new route at the end
router.get('/with-theatres', movieController.getMoviesWithTheatresByCity);

// ------------------------ RENDER MOVIE PAGES ------------------------
// Render city movies page (must be before /page/:id)
router.get('/page/by-city', async (req, res) => {
  const city = req.query.city;
  if (!city) return res.status(400).send('City is required');

  try {
    const theatres = await Theatre.findAll({ where: { location: city } });
    const theatreIds = theatres.map(t => t.id);
    let movies = [];
    if (theatreIds.length > 0) {
      const shows = await Show.findAll({
        where: { theatre_id: theatreIds },
        include: [{ model: Movie, as: 'movie' }],
      });

      const moviesMap = {};
      shows.forEach(show => {
        const movie = show.movie;
        if (movie && !moviesMap[movie.id]) moviesMap[movie.id] = movie;
      });

      movies = Object.values(moviesMap);
    }

    res.render('city-movies', { city, movies });
  } catch (err) {
    console.error('Error rendering city movies page:', err);
    res.status(500).send('Internal server error');
  }
});
// Render a single movie page by ID
router.get('/page/:id', movieController.renderMoviePage);
// Get theatres showing a specific movie in a specific city
router.get('/:movieId/theatres/:cityName', movieController.getTheatresByMovieAndCity);

// ⚠ Keep this LAST so it doesn’t override /page/:id
router.get('/:id', movieController.getMovieById);

// Update a movie (Admin only)
router.put('/:id', authenticateAdmin, movieController.updateMovie);

// Delete a movie (Admin only)
router.delete('/:id', authenticateAdmin, movieController.deleteMovie);

module.exports = router;
