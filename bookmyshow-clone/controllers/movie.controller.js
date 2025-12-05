const { Op } = require('sequelize');
const Movie = require('../models/movie.model');
const Theatre = require('../models/theatre.model');
const Show = require('../models/show.model'); // You already need this too
const Actor = require('../models/actor.model');
// Detect database dialect for case-insensitive search
const useILike = Movie.sequelize.getDialect() === 'postgres';

// ------------------------ CREATE MOVIE ------------------------
exports.createMovie = async (req, res) => {
  try {
    const data = req.body;

    if (Array.isArray(data)) {
      for (const movie of data) {
        if (!movie.title || !movie.language || !movie.duration || !movie.genre) {
          return res.status(400).json({ message: 'Each movie must have title, language, duration, and genre' });
        }
      }

      const movies = await Movie.bulkCreate(
        data.map(movie => ({
          ...movie,
          created_at: new Date(),
          updated_at: new Date(),
        }))
      );

      return res.status(201).json({ message: 'Movies created successfully', data: movies });
    }
    const { title, language, duration, genre, description, release_date } = data;
    if (!title || !language || !duration || !genre) {
      return res.status(400).json({ message: 'Title, language, duration and genre are required' });
    }
    const movie = await Movie.create({
      title,
      language,
      duration,
      genre,
      description,
      release_date,
      created_at: new Date(),
      updated_at: new Date(),
    });

    res.status(201).json({ message: 'Movie created successfully', data: movie });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// ------------------------ GET ALL MOVIES ------------------------
exports.getAllMovies = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const sort = req.query.sort || 'id';
    const order = req.query.order === 'desc' ? 'DESC' : 'ASC';

    const movies = await Movie.findAndCountAll({
      limit,
      offset,
      order: [[sort, order]],
    });

    res.json({
      totalItems: movies.count,
      totalPages: Math.ceil(movies.count / limit),
      currentPage: page,
      data: movies.rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// ------------------------ GET MOVIE BY ID ------------------------
exports.getMovieById = async (req, res) => {
  try {
    const movie = await Movie.findByPk(req.params.id, {
      include: [
        { model: Actor, as: 'actors', attributes: ['id', 'name', 'gender'] }
      ]
    });

    if (!movie) return res.status(404).json({ message: 'Movie not found' });

    res.json(movie); // movie.actors will now be included
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
// ------------------------ UPDATE MOVIE ------------------------
exports.updateMovie = async (req, res) => {
  try {
    const movie = await Movie.findByPk(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found' });

    const { title, language, duration, genre, description, release_date } = req.body;

    await movie.update({
      title: title || movie.title,
      language: language || movie.language,
      duration: duration || movie.duration,
      genre: genre || movie.genre,
      description: description || movie.description,
      release_date: release_date || movie.release_date,
      updated_at: new Date(),
    });

    res.json({ message: 'Movie updated successfully', movie });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// ------------------------ DELETE MOVIE ------------------------
exports.deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findByPk(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found' });

    await movie.destroy();
    res.json({ message: 'Movie deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// ------------------------ SEARCH MOVIES ------------------------
exports.searchMovies = async (req, res) => {
  try {
    const { title, genre } = req.query;
    if (!title && !genre) {
      return res.status(400).json({ message: 'Please provide title or genre to search' });
    }

    const likeOp = useILike ? Op.iLike : Op.like; // Auto-detect dialect

    const where = {};
    if (title) where.title = { [likeOp]: `%${title}%` };
    if (genre) where.genre = { [likeOp]: `%${genre}%` };

    const movies = await Movie.findAll({ where });
    res.json(movies);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// ------------------------ FILTER BY LANGUAGE ------------------------
exports.getMoviesByLanguage = async (req, res) => {
  try {
    const language = req.params.language;
    const likeOp = useILike ? Op.iLike : Op.like;

    const movies = await Movie.findAll({
      where: { language: { [likeOp]: language } },
    });
    res.json(movies);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// ------------------------ FILTER BY DURATION ------------------------
exports.filterByDuration = async (req, res) => {
  try {
    const min = parseInt(req.query.min) || 0;
    const max = parseInt(req.query.max) || 10000;

    const movies = await Movie.findAll({
      where: { duration: { [Op.between]: [min, max] } },
    });

    res.json(movies);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// ------------------------ RENDER MOVIE PAGE ------------------------
exports.renderMoviePage = async (req, res) => {
  try {
    const movieId = req.params.id;

    // Fetch movie with actors
    const movie = await Movie.findByPk(movieId, {
      include: [
        { model: Actor, as: 'actors', attributes: ['id', 'name', 'gender'] }
      ]
    });

    if (!movie) return res.status(404).send('Movie not found');

    res.render('movie-details', { movie: movie.get({ plain: true }) });
  } catch (err) {
    console.error('Error rendering movie page:', err);
    res.status(500).send('Internal server error');
  }
};

exports.getMoviesByCity = async (req, res) => {
  try {
    const city = req.query.city;
    if (!city) return res.status(400).json({ message: 'City is required' });

    // 1️⃣ Find theatres in the city
    const theatres = await Theatre.findAll({ where: { location: city } });
    const theatreIds = theatres.map(t => t.id);

    if (theatreIds.length === 0) return res.json({ movies: [] });

    // 2️⃣ Find shows in these theatres and include the movie
    const shows = await Show.findAll({
      where: { theatre_id: theatreIds },
      include: [{ model: Movie, as: 'movie' }], // make sure 'as' matches your association
    });

    // 3️⃣ Extract unique movies
    const moviesMap = {};
    shows.forEach(show => {
      if (show.movie && !moviesMap[show.movie.id]) {
        moviesMap[show.movie.id] = show.movie;
      }
    });

    const movies = Object.values(moviesMap);

    // ✅ send only movies array
    res.json({ movies });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// ------------------------ GET THEATRES BY MOVIE & CITY ------------------------
exports.getTheatresByMovieAndCity = async (req, res) => {
  try {
    const { movieId, cityName } = req.params;

    if (!movieId || !cityName) {
      return res.status(400).json({ message: 'Movie ID and City Name are required' });
    }

    // 1️⃣ Find theatres in that city
    const theatres = await Theatre.findAll({
      where: { location: cityName },
      include: [
        {
          model: Show,
          as: 'shows',
          where: { movie_id: movieId },
          required: true,
        },
      ],
    });

    if (theatres.length === 0) {
      return res.json({ message: 'No theatres found for this movie in this city', theatres: [] });
    }

    // 2️⃣ Return theatres list
    res.json({ theatres });
  } catch (error) {
    console.error('Error fetching theatres:', error);
    res.status(500).json({ message: 'Internal server error', error });
  }
};

// GET /api/movies-with-theatres?city=Hyderabad
exports.getMoviesWithTheatresByCity = async (req, res) => {
  try {
    const city = req.query.city;
    if (!city) return res.status(400).json({ message: 'City is required' });

    // 1️⃣ Find theatres in the city
    const theatres = await Theatre.findAll({ where: { location: city } });
    const theatreIds = theatres.map(t => t.id);
    if (theatreIds.length === 0) return res.json({ movies: [] });

    // 2️⃣ Find shows in these theatres and include movies
    const shows = await Show.findAll({
      where: { theatre_id: theatreIds },
      include: [{ model: Movie, as: 'movie' }],
    });

    // 3️⃣ Build map: movieId → { movie, theatres: [] }
    const moviesMap = {};
    shows.forEach(show => {
      if (!show.movie) return;
      if (!moviesMap[show.movie.id]) {
        moviesMap[show.movie.id] = {
          movie: show.movie,
          theatres: [],
        };
      }
      // Add theatre info
      const theatre = theatres.find(t => t.id === show.theatre_id);
      if (theatre && !moviesMap[show.movie.id].theatres.some(t => t.id === theatre.id)) {
        moviesMap[show.movie.id].theatres.push(theatre);
      }
    });

    const moviesWithTheatres = Object.values(moviesMap);
    res.json({ movies: moviesWithTheatres });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
};




