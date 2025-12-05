const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');

// Admin login route
router.post('/login', userController.adminLogin);

module.exports = router;
