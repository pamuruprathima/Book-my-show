const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');

// CRUD
router.post('/', paymentController.createPayment);           // Create payment
router.get('/', paymentController.getAllPayments);           // Get all payments
router.get('/:id', paymentController.getPaymentById);        // Get payment by ID
router.put('/:id', paymentController.updatePayment);         // Update payment
router.delete('/:id', paymentController.deletePayment);      // Delete payment

module.exports = router;
