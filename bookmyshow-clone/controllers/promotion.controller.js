const Promotion = require('../models/promotion.model');

// Create Promotion
exports.createPromotion = async (req, res) => {
  try {
    const { code, description, discount_percent, valid_from, valid_to } = req.body;

    if (!code || !discount_percent || !valid_from || !valid_to) {
      return res.status(400).json({ message: 'code, discount_percent, valid_from and valid_to are required' });
    }

    const promotion = await Promotion.create({
      code, description, discount_percent, valid_from, valid_to,
      created_at: new Date(),
      updated_at: new Date()
    });

    res.status(201).json({ message: 'Promotion created successfully', data: promotion });
  } catch (error) {
    console.error('Error creating promotion:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// Get All Promotions
exports.getAllPromotions = async (req, res) => {
  try {
    const promotions = await Promotion.findAll({ order: [['valid_from', 'ASC']] });
    res.json({ count: promotions.length, data: promotions });
  } catch (error) {
    console.error('Error fetching promotions:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get Promotion by ID
exports.getPromotionById = async (req, res) => {
  try {
    const promotion = await Promotion.findByPk(req.params.id);
    if (!promotion) return res.status(404).json({ message: 'Promotion not found' });
    res.json(promotion);
  } catch (error) {
    console.error('Error fetching promotion:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update Promotion
exports.updatePromotion = async (req, res) => {
  try {
    const promotion = await Promotion.findByPk(req.params.id);
    if (!promotion) return res.status(404).json({ message: 'Promotion not found' });

    await promotion.update({ ...req.body, updated_at: new Date() });
    res.json({ message: 'Promotion updated successfully', data: promotion });
  } catch (error) {
    console.error('Error updating promotion:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete Promotion
exports.deletePromotion = async (req, res) => {
  try {
    const promotion = await Promotion.findByPk(req.params.id);
    if (!promotion) return res.status(404).json({ message: 'Promotion not found' });

    await promotion.destroy();
    res.json({ message: 'Promotion deleted successfully' });
  } catch (error) {
    console.error('Error deleting promotion:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Apply Coupon
exports.applyCoupon = async (req, res) => {
  try {
    const { code, amount } = req.body;

    if (!code || !amount) {
      return res.status(400).json({ message: "Coupon code and amount are required" });
    }

    // Find promotion by code
    const promotion = await Promotion.findOne({ where: { code } });

    if (!promotion) {
      return res.status(404).json({ message: "Invalid coupon" });
    }

    const today = new Date();
    if (today < new Date(promotion.valid_from) || today > new Date(promotion.valid_to)) {
      return res.status(400).json({ message: "Coupon is expired or not yet valid" });
    }

    // Calculate discount
    const discount = (parseFloat(promotion.discount_percent) / 100) * parseFloat(amount);

    res.json({ discount: discount.toFixed(2) });
  } catch (error) {
    console.error("Error applying coupon:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

