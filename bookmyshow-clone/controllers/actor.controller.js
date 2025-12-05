const Actor = require('../models/actor.model');
const Movie = require('../models/movie.model');

// Create Actor
exports.createActor = async (req, res) => {
  try {
    const { name, gender, movie_id } = req.body;
    if (!name || !movie_id) {
      return res.status(400).json({ message: 'name and movie_id are required' });
    }

    const actor = await Actor.create({ name, gender, movie_id, created_at: new Date(), updated_at: new Date() });
    res.status(201).json(actor);
  } catch (error) {
    console.error('Error creating actor:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// Get All Actors
exports.getAllActors = async (req, res) => {
  try {
    const actors = await Actor.findAll({
      include: [{ model: Movie, as: 'movie', attributes: ['id', 'title'] }]
    });
    res.json(actors);
  } catch (error) {
    console.error('Error fetching actors:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get Actor by ID
exports.getActorById = async (req, res) => {
  try {
    const actor = await Actor.findByPk(req.params.id, {
      include: [{ model: Movie, as: 'movie', attributes: ['id', 'title'] }]
    });
    if (!actor) return res.status(404).json({ message: 'Actor not found' });
    res.json(actor);
  } catch (error) {
    console.error('Error fetching actor:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update Actor
exports.updateActor = async (req, res) => {
  try {
    const actor = await Actor.findByPk(req.params.id);
    if (!actor) return res.status(404).json({ message: 'Actor not found' });

    await actor.update({ ...req.body, updated_at: new Date() });
    res.json({ message: 'Actor updated successfully', actor });
  } catch (error) {
    console.error('Error updating actor:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete Actor
exports.deleteActor = async (req, res) => {
  try {
    const actor = await Actor.findByPk(req.params.id);
    if (!actor) return res.status(404).json({ message: 'Actor not found' });

    await actor.destroy();
    res.json({ message: 'Actor deleted successfully' });
  } catch (error) {
    console.error('Error deleting actor:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
