// routes/review.routes.js
const express = require('express');
const router = express.Router();

// Fix path here
const reviewController = require('../controllers/reviews.controller');  

// CRUD routes
router.post('/', reviewController.createReview);
router.get('/', reviewController.getAllReviews);
router.get('/:id', reviewController.getReviewById);
router.put('/:id', reviewController.updateReview);
router.delete('/:id', reviewController.deleteReview);

module.exports = router;
