const express = require('express');
const router = express.Router();
const { requestEmergencyRoute, getEmergencyVehicles, completeEmergency, getOptimalRoute } = require('../controllers/emergencyController');
const { verifyToken, isPoliceOrAdmin, isAdmin } = require('../middleware/authMiddleware');

/**
 * @swagger
 * /api/emergency/request:
 *   post:
 *     summary: Request emergency route for ambulance, police, or fire truck
 *     tags: [Emergency]
 *     security:
 *       - bearerAuth: []
 */
router.route('/request')
    .post(verifyToken, isPoliceOrAdmin, requestEmergencyRoute);

/**
 * @swagger
 * /api/emergency/vehicles:
 *   get:
 *     summary: Get all active emergency vehicles
 *     tags: [Emergency]
 *     security:
 *       - bearerAuth: []
 */
router.route('/vehicles')
    .get(verifyToken, getEmergencyVehicles);

/**
 * @swagger
 * /api/emergency/complete/{id}:
 *   put:
 *     summary: Mark emergency as complete
 *     tags: [Emergency]
 *     security:
 *       - bearerAuth: []
 */
router.route('/complete/:vehicle_id')
    .put(verifyToken, isPoliceOrAdmin, completeEmergency);

/**
 * @swagger
 * /api/emergency/route:
 *   post:
 *     summary: Get optimal route between two signals
 *     tags: [Emergency]
 *     security:
 *       - bearerAuth: []
 */
router.route('/route')
    .post(verifyToken, getOptimalRoute);

module.exports = router;
