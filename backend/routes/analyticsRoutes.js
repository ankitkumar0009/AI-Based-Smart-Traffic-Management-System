const express = require('express');
const router = express.Router();
const { getAnalytics, getReports, exportReport } = require('../controllers/analyticsController');
const { verifyToken, isOperator } = require('../middleware/authMiddleware');

/**
 * @swagger
 * /api/analytics:
 *   get:
 *     summary: Get dashboard analytics data
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', verifyToken, getAnalytics);

/**
 * @swagger
 * /api/analytics/reports:
 *   get:
 *     summary: Get list of generated reports
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 */
router.get('/reports', verifyToken, isOperator, getReports);

/**
 * @swagger
 * /api/analytics/export:
 *   get:
 *     summary: Export report to PDF, CSV, or Excel
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 */
router.get('/export', verifyToken, isOperator, exportReport);

module.exports = router;
