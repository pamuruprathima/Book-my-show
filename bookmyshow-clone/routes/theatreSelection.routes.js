// routes/theatreSelection.routes.js
const express = require('express');
const router = express.Router();

const Movie = require('../models/movie.model');
const Show = require('../models/show.model');
const Theatre = require('../models/theatre.model');
router.get('/select-theatre', async (req, res) => {
  const movieId = req.query.movieId;

  if (!movieId) {
    return res.status(400).send('Movie ID is required');
  }

  try {
    const movie = await Movie.findByPk(movieId);

    if (!movie) {
      console.log('Movie not found for ID:', movieId);
      return res.status(404).send('Movie not found');
    }

    const shows = await Show.findAll({
      where: { movie_id: movieId },
      include: { model: Theatre, as: 'theatre' }
    });

    const theatresMap = {};
    shows.forEach(show => {
      const theatre = show.theatre;
      if (!theatre) return;

      if (!theatresMap[theatre.id]) {
        theatresMap[theatre.id] = { theatre, shows: [] };
      }
      theatresMap[theatre.id].shows.push(show);
    });

    const theatres = Object.values(theatresMap);

    console.log('Rendering select-theatre with movie:', movie.title, 'and theatres:', theatres.length);

    res.render('select-theatre', { movie, theatres });
  } catch (err) {
    console.error('Error in /select-theatre route:', err);
    res.status(500).send({ message: 'Internal server error' });
  }
});


module.exports = router;
