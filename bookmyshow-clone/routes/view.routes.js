const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');

const Movie = require('../models/movie.model');
const Theatre = require('../models/theatre.model');
const Show = require('../models/show.model');

// --------------------------------------------
// 🌆 Home Page → City Selection UI
// URL: /
router.get('/', (req, res) => {
  const cities = [
    { name: "Hyderabad", img: "hyderabad.png" },
    { name: "Bengaluru", img: "bengaluru.png" },
    { name: "Chennai", img: "chennai.png" },
    { name: "Delhi-NCR", img: "delhi-ncr.png" },
    { name: "Mumbai", img: "mumbai.png" },
    { name: "Chandigarh", img: "chandigarh.png" },
    { name: "Ahmedabad", img: "ahmedabad.png" },
    { name: "Pune", img: "pune.png" },
    { name: "Kolkata", img: "kolkata.png" },
    { name: "Kochi", img: "kochi.png" }
  ];

  res.render('city', { cities });
});

// --------------------------------------------
// 🎬 Movie Details Page
router.get('/view/movies/:id', async (req, res) => {
  try {
    const movie = await Movie.findByPk(req.params.id);
    if (!movie) return res.status(404).send('Movie not found');
    res.render('movie', { movie });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error loading movie details');
  }
});

// --------------------------------------------
// 🎯 Movies by City
router.get('/movies', async (req, res) => {
  try {
    const city = req.query.city;
    if (!city) return res.redirect('/');

    // 1️⃣ Find theatres in the city (case-insensitive)
    const theatres = await Theatre.findAll({
      where: {
        location: { [Op.iLike]: city } // For Postgres; use Op.like for MySQL
      }
    });
    const theatreIds = theatres.map(t => t.id);

    console.log('Theatres found:', theatreIds);

    if (theatreIds.length === 0) {
      return res.render('movies-by-location', { movies: [], location: city });
    }

    // 2️⃣ Find shows in those theatres including movies
    const shows = await Show.findAll({
      where: { theatre_id: { [Op.in]: theatreIds } },
      include: Movie
    });

    console.log('Shows found:', shows.length);

    // 3️⃣ Extract unique movies
    const moviesMap = {};
    shows.forEach(show => {
      const movie = show.Movie;
      if (movie && !moviesMap[movie.id]) moviesMap[movie.id] = movie;
    });

    const movies = Object.values(moviesMap);

    res.render('movies-by-location', { movies, location: city });
  } catch (error) {
    console.error('Error fetching movies by city:', error);
    res.status(500).send('Failed to load movies for this city');
  }
});

module.exports = router;
