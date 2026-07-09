// Performance Metrics Routes
const express = require('express');
const router = express.Router();
const performanceController = require('../controllers/performanceController');
const { verifyToken } = require('../middleware/authMiddleware');

// POST record metric
router.post('/metrics', verifyToken, performanceController.recordMetric);

// GET metrics summary
router.get('/metrics/summary', verifyToken, performanceController.getMetricsSummary);

// GET metric history
router.get('/metrics/:metric_type', verifyToken, performanceController.getMetricHistory);

// GET system health score
router.get('/health', verifyToken, performanceController.getSystemHealthScore);

// GET traffic metrics
router.get('/traffic', verifyToken, performanceController.getTrafficMetrics);

// GET incident metrics
router.get('/incidents', verifyToken, performanceController.getIncidentMetrics);

// GET API performance
router.get('/api/performance', verifyToken, performanceController.getApiPerformance);

// GET performance dashboard
router.get('/dashboard', verifyToken, performanceController.getDashboard);

module.exports = router;
