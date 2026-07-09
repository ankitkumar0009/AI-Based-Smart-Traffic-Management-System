// Performance Metrics Controller
const performanceMetricsService = require('../services/performanceMetricsService');
const logger = require('../config/logger');

exports.recordMetric = async (req, res) => {
    try {
        const { metric_type, value, unit } = req.body;

        const result = await performanceMetricsService.recordMetric(metric_type, value, unit);
        res.json({ success: true, message: 'Metric recorded', id: result.insertId });
    } catch (error) {
        logger.error('Error recording metric:', error);
        res.status(500).json({ error: 'Failed to record metric' });
    }
};

exports.getMetricsSummary = async (req, res) => {
    try {
        const { time_range_hours = 24 } = req.query;

        const metrics = await performanceMetricsService.getMetricsSummary(parseInt(time_range_hours));
        res.json({ metrics, count: metrics.length });
    } catch (error) {
        logger.error('Error fetching metrics summary:', error);
        res.status(500).json({ error: 'Failed to fetch metrics' });
    }
};

exports.getMetricHistory = async (req, res) => {
    try {
        const { metric_type } = req.params;
        const { time_range_hours = 24 } = req.query;

        const history = await performanceMetricsService.getMetricHistory(metric_type, parseInt(time_range_hours));
        res.json({ metric_type, data: history, count: history.length });
    } catch (error) {
        logger.error('Error fetching metric history:', error);
        res.status(500).json({ error: 'Failed to fetch metric history' });
    }
};

exports.getSystemHealthScore = async (req, res) => {
    try {
        const health = await performanceMetricsService.getSystemHealthScore();
        res.json(health);
    } catch (error) {
        logger.error('Error calculating health score:', error);
        res.status(500).json({ error: 'Failed to calculate health score' });
    }
};

exports.getTrafficMetrics = async (req, res) => {
    try {
        const { time_range_hours = 24 } = req.query;

        const metrics = await performanceMetricsService.getTrafficMetrics(parseInt(time_range_hours));
        res.json({ ...metrics, time_range_hours: parseInt(time_range_hours) });
    } catch (error) {
        logger.error('Error fetching traffic metrics:', error);
        res.status(500).json({ error: 'Failed to fetch traffic metrics' });
    }
};

exports.getIncidentMetrics = async (req, res) => {
    try {
        const { time_range_hours = 24 } = req.query;

        const metrics = await performanceMetricsService.getIncidentMetrics(parseInt(time_range_hours));
        res.json({ ...metrics, time_range_hours: parseInt(time_range_hours) });
    } catch (error) {
        logger.error('Error fetching incident metrics:', error);
        res.status(500).json({ error: 'Failed to fetch incident metrics' });
    }
};

exports.getApiPerformance = async (req, res) => {
    try {
        const { time_range_hours = 1 } = req.query;

        const performance = await performanceMetricsService.getApiPerformance(parseInt(time_range_hours));
        res.json({ endpoints: performance, count: performance.length });
    } catch (error) {
        logger.error('Error fetching API performance:', error);
        res.status(500).json({ error: 'Failed to fetch API performance' });
    }
};

exports.getDashboard = async (req, res) => {
    try {
        const health = await performanceMetricsService.getSystemHealthScore();
        const trafficMetrics = await performanceMetricsService.getTrafficMetrics(24);
        const incidentMetrics = await performanceMetricsService.getIncidentMetrics(24);
        const summary = await performanceMetricsService.getMetricsSummary(24);

        res.json({
            health,
            traffic: trafficMetrics,
            incidents: incidentMetrics,
            metrics_summary: summary
        });
    } catch (error) {
        logger.error('Error fetching performance dashboard:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard' });
    }
};
