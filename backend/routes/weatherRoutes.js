// Weather Routes
const express = require('express');
const router = express.Router();
const weatherController = require('../controllers/weatherController');
const { verifyToken } = require('../middleware/authMiddleware');

// GET current weather for a location
router.get('/current', verifyToken, weatherController.getCurrentWeather);

// POST record weather data
router.post('/record', verifyToken, weatherController.recordWeather);

// GET weather impact on traffic
router.get('/impact', verifyToken, weatherController.getWeatherImpact);

// GET weather history
router.get('/history', verifyToken, weatherController.getWeatherHistory);

module.exports = router;
