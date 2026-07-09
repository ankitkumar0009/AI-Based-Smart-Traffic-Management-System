// Vehicle Tracking Routes
const express = require('express');
const router = express.Router();
const vehicleTrackingController = require('../controllers/vehicleTrackingController');
const { verifyToken } = require('../middleware/authMiddleware');

// POST update vehicle location
router.post('/location', verifyToken, vehicleTrackingController.updateVehicleLocation);

// GET current location of vehicle
router.get('/:vehicle_id/current-location', verifyToken, vehicleTrackingController.getCurrentLocation);

// GET tracking history of vehicle
router.get('/:vehicle_id/history', verifyToken, vehicleTrackingController.getTrackingHistory);

// GET all active vehicles
router.get('/active', verifyToken, vehicleTrackingController.getActiveVehicles);

// GET vehicle journey statistics
router.get('/:vehicle_id/stats', verifyToken, vehicleTrackingController.getJourneyStats);

// GET vehicles in specific area
router.get('/area/search', verifyToken, vehicleTrackingController.getVehiclesInArea);

// GET vehicle map visualization
router.get('/map/all', verifyToken, vehicleTrackingController.getVehicleMap);

module.exports = router;
