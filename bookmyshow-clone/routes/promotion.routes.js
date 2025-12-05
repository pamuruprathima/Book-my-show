const express = require('express');
const router = express.Router();
const promotionController = require('../controllers/promotion.controller');

// ✅ FRONTEND WILL CALL THIS TO SHOW OFFERS
router.get('/', promotionController.getAllPromotions); // Get all promotions (for Offers tab)

// ✅ CRUD ROUTES (already existing)
router.post('/', promotionController.createPromotion);        // Create promotion
router.get('/:id', promotionController.getPromotionById);     // Get promotion by ID
router.put('/:id', promotionController.updatePromotion);      // Update promotion
router.delete('/:id', promotionController.deletePromotion);   // Delete promotion
router.post("/apply", promotionController.applyCoupon);
module.exports = router;
