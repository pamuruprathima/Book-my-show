const Review = require('../models/review.model');
const User = require('../models/user.model');
const Movie = require('../models/movie.model');

// Create a review
exports.createReview = async (req, res) => {
  try {
    const { user_id, movie_id, rating, comment } = req.body;

    if (!user_id || !movie_id || !rating) {
      return res.status(400).json({ message: 'user_id, movie_id and rating are required' });
    }

    const review = await Review.create({ user_id, movie_id, rating, comment });
    res.status(201).json({ message: 'Review created successfully', data: review });
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// Get all reviews
exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.findAll({
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Movie, as: 'movie', attributes: ['id', 'title'] }
      ],
      order: [['created_at', 'DESC']]
    });
    res.json({ count: reviews.length, data: reviews });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get review by ID
exports.getReviewById = async (req, res) => {
  try {
    const review = await Review.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Movie, as: 'movie', attributes: ['id', 'title'] }
      ]
    });
    if (!review) return res.status(404).json({ message: 'Review not found' });
    res.json(review);
  } catch (error) {
    console.error('Error fetching review:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update review
exports.updateReview = async (req, res) => {
  try {
    const review = await Review.findByPk(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    await review.update({ ...req.body, updated_at: new Date() });
    res.json({ message: 'Review updated successfully', data: review });
  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete review
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findByPk(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    await review.destroy();
    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
