const Payment = require('../models/payment.model');
const User = require('../models/user.model');
const Booking = require('../models/booking.model');

// Create Payment
exports.createPayment = async (req, res) => {
  try {
    const { user_id, booking_id, amount, payment_method, payment_status, transaction_id } = req.body;

    if (!user_id || !booking_id || !amount || !payment_method) {
      return res.status(400).json({ message: 'user_id, booking_id, amount, and payment_method are required' });
    }

    const payment = await Payment.create({
      user_id,
      booking_id,
      amount,
      payment_method,
      payment_status: payment_status || 'pending',
      transaction_id,
      created_at: new Date(),
      updated_at: new Date()
    });

    res.status(201).json({ message: 'Payment created successfully', payment });
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// Get all payments
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.findAll({
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Booking, as: 'booking', attributes: ['id', 'total_amount', 'status'] }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ count: payments.length, data: payments });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// Get payment by ID
exports.getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Booking, as: 'booking', attributes: ['id', 'total_amount', 'status'] }
      ]
    });

    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    res.json(payment);
  } catch (error) {
    console.error('Error fetching payment:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// Update payment
exports.updatePayment = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    await payment.update({ ...req.body, updated_at: new Date() });
    res.json({ message: 'Payment updated successfully', payment });
  } catch (error) {
    console.error('Error updating payment:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

// Delete payment
exports.deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    await payment.destroy();
    res.json({ message: 'Payment deleted successfully' });
  } catch (error) {
    console.error('Error deleting payment:', error);
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};
