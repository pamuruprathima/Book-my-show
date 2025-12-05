const { Op } = require('sequelize');
const Show = require('../models/show.model');
const Movie = require('../models/movie.model');
const Theatre = require('../models/theatre.model');

// Create Show (single or multiple)
exports.createShow = async (req, res) => {
  try {
    const data = req.body;

    if (Array.isArray(data)) {
      if (data.length === 0)
        return res.status(400).json({ message: 'Provide at least one show to create' });

      const showsWithTimestamps = data.map(show => ({
        ...show,
        created_at: new Date(),
        updated_at: new Date()
      }));

      const createdShows = await Show.bulkCreate(showsWithTimestamps);
      return res.status(201).json({ message: 'Shows created successfully', data: createdShows });

    } else {
      const { movie_id, theatre_id, show_date, show_time, price, language, format } = data;
      if (!movie_id || !theatre_id || !show_date || !show_time || !price) {
        return res.status(400).json({ message: 'Movie, Theatre, Date, Time, and Price are required' });
      }

      const show = await Show.create({
        movie_id, theatre_id, show_date, show_time, price, language, format,
        created_at: new Date(),
        updated_at: new Date()
      });

      return res.status(201).json(show);
    }
  } catch (error) {
    console.error('Error creating show:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// Get All Shows with pagination
exports.getAllShows = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const shows = await Show.findAndCountAll({
      include: [
        { model: Movie, as: 'movie', attributes: ['id', 'title'] },
        { model: Theatre, as: 'theatre', attributes: ['id', 'name', 'location'] }
      ],
      order: [['show_date', 'ASC'], ['show_time', 'ASC']],
      limit,
      offset
    });

    res.json({
      totalItems: shows.count,
      totalPages: Math.ceil(shows.count / limit),
      currentPage: page,
      data: shows.rows
    });
  } catch (error) {
    console.error('Error fetching shows:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get Show by ID
exports.getShowById = async (req, res) => {
  try {
    const show = await Show.findByPk(req.params.id, {
      include: [
        { model: Movie, as: 'movie', attributes: ['id', 'title'] },
        { model: Theatre, as: 'theatre', attributes: ['id', 'name', 'location'] }
      ]
    });

    if (!show) return res.status(404).json({ message: 'Show not found' });

    res.json(show);
  } catch (error) {
    console.error('Error fetching show:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update show
exports.updateShow = async (req, res) => {
  try {
    const show = await Show.findByPk(req.params.id);
    if (!show) return res.status(404).json({ message: 'Show not found' });

    await show.update({ ...req.body, updated_at: new Date() });
    res.json({ message: 'Show updated successfully', show });
  } catch (error) {
    console.error('Error updating show:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
// Delete show
exports.deleteShow = async (req, res) => {
  try {
    const show = await Show.findByPk(req.params.id);
    if (!show) return res.status(404).json({ message: 'Show not found' });

    await show.destroy();
    res.json({ message: 'Show deleted successfully' });
  } catch (error) {
    console.error('Error deleting show:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get shows by movie
exports.getShowsByMovie = async (req, res) => {
  try {
    const { movie_id } = req.params;
    const shows = await Show.findAll({
      where: { movie_id },
      include: [
        { model: Movie, as: 'movie', attributes: ['id', 'title'] },
        { model: Theatre, as: 'theatre', attributes: ['id', 'name', 'location'] }
      ],
      order: [['show_date', 'ASC'], ['show_time', 'ASC']]
    });
    res.json(shows);
  } catch (error) {
    console.error('Error fetching shows by movie:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get shows by theatre
exports.getShowsByTheatre = async (req, res) => {
  try {
    const { theatre_id } = req.params;
    const shows = await Show.findAll({
      where: { theatre_id },
      include: [
        { model: Movie, as: 'movie', attributes: ['id', 'title'] },
        { model: Theatre, as: 'theatre', attributes: ['id', 'name', 'location'] }
      ],
      order: [['show_date', 'ASC'], ['show_time', 'ASC']]
    });
    res.json(shows);
  } catch (error) {
    console.error('Error fetching shows by theatre:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};


// Get shows by city and movie
exports.getShowsByCityAndMovie = async (req, res) => {
  try {
    const { city, movieId } = req.query;
    if (!city || !movieId) return res.status(400).json({ message: 'City and movieId are required' });

    // Find theatres in that city
    const theatres = await require('../models/theatre.model').findAll({
      where: { location: city }
    });

    const theatreIds = theatres.map(t => t.id);
    if (theatreIds.length === 0) return res.json({ shows: [] });

    // Find shows in those theatres for the movie
    const shows = await Show.findAll({
      where: {
        theatre_id: theatreIds,
        movie_id: movieId
      },
      include: [
        { model: require('../models/theatre.model'), as: 'theatre', attributes: ['name'] }
      ],
      order: [['show_date', 'ASC'], ['show_time', 'ASC']]
    });

    const formattedShows = shows.map(s => ({
      id: s.id,
      theatre_name: s.theatre.name,
      show_date: s.show_date,
      show_time: s.show_time
    }));

    res.json({ shows: formattedShows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

