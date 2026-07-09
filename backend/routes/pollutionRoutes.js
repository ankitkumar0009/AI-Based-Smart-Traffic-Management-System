// Pollution Routes
const express = require('express');
const router = express.Router();
const pollutionController = require('../controllers/pollutionController');
const { verifyToken } = require('../middleware/authMiddleware');

// GET pollution data for location
router.get('/data', verifyToken, pollutionController.getPollutionData);

// POST record pollution data
router.post('/record', verifyToken, pollutionController.recordPollution);

// GET health impact from pollution
router.get('/health-impact', verifyToken, pollutionController.getHealthImpact);

// GET all pollution data
router.get('/all', verifyToken, pollutionController.getAllPollutionData);

// GET pollution map visualization
router.get('/map', verifyToken, pollutionController.getPollutionMap);

module.exports = router;
