const express = require('express');
const router = express.Router();
const { registerStudent, loginStudent } = require('../controllers/authController');

// POST /api/register
router.post('/register', registerStudent);

// POST /api/login
router.post('/login', loginStudent);

module.exports = router;
