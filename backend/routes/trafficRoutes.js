const express = require('express');
const router = express.Router();
const { getTrafficStatus, logTraffic, getSignals, updateSignal, getAnomalies, getLiveTraffic, predictTraffic } = require('../controllers/trafficController');
const { verifyToken, isPoliceOrAdmin, isAdmin } = require('../middleware/authMiddleware');

/**
 * @swagger
 * /api/traffic:
 *   get:
 *     summary: Get real-time traffic status with AI predictions
 *     tags: [Traffic]
 *     security:
 *       - bearerAuth: []
 *   post:
 *     summary: Log new traffic density
 *     tags: [Traffic]
 *     security:
 *       - bearerAuth: []
 */
router.route('/')
    .get(verifyToken, getTrafficStatus)
    .post(verifyToken, isPoliceOrAdmin, logTraffic);

/**
 * @swagger
 * /api/traffic/live:
 *   get:
 *     summary: Get live traffic data from last 5 minutes
 *     tags: [Traffic]
 *     security:
 *       - bearerAuth: []
 */
router.route('/live')
    .get(verifyToken, getLiveTraffic);

/**
 * @swagger
 * /api/traffic/predict:
 *   post:
 *     summary: Predict traffic for next hours using AI
 *     tags: [Traffic]
 *     security:
 *       - bearerAuth: []
 */
router.route('/predict')
    .post(verifyToken, predictTraffic);

/**
 * @swagger
 * /api/traffic/anomalies:
 *   get:
 *     summary: Detect traffic anomalies using AI/DSA
 *     tags: [Traffic]
 *     security:
 *       - bearerAuth: []
 */
router.route('/anomalies')
    .get(verifyToken, getAnomalies);

/**
 * @swagger
 * /api/traffic/signals:
 *   get:
 *     summary: Get all signals with current traffic data
 *     tags: [Traffic]
 *     security:
 *       - bearerAuth: []
 */
router.route('/signals')
    .get(verifyToken, getSignals);

/**
 * @swagger
 * /api/traffic/signals/{id}:
 *   put:
 *     summary: Update signal status and duration
 *     tags: [Traffic]
 *     security:
 *       - bearerAuth: []
 */
router.route('/signals/:id')
    .put(verifyToken, isPoliceOrAdmin, updateSignal);

module.exports = router;
