// Performance Metrics Service - System performance monitoring
const db = require('../config/db');
const logger = require('../config/logger');

class PerformanceMetricsService {
    /**
     * Record performance metric
     */
    async recordMetric(metricType, value, unit = null) {
        try {
            const query = 'INSERT INTO performance_metrics (metric_type, value, unit) VALUES (?, ?, ?)';
            const [result] = await db.promise().query(query, [metricType, value, unit]);
            return result;
        } catch (error) {
            logger.error('Error recording metric:', error);
            throw error;
        }
    }

    /**
     * Get metrics summary
     */
    async getMetricsSummary(timeRangeHours = 24) {
        try {
            const query = `
                SELECT 
                    metric_type,
                    AVG(value) as avg_value,
                    MAX(value) as max_value,
                    MIN(value) as min_value,
                    COUNT(*) as data_points,
                    unit
                FROM performance_metrics
                WHERE timestamp > DATE_SUB(NOW(), INTERVAL ? HOUR)
                GROUP BY metric_type, unit
                ORDER BY metric_type
            `;
            const [results] = await db.promise().query(query, [timeRangeHours]);
            return results;
        } catch (error) {
            logger.error('Error fetching metrics summary:', error);
            throw error;
        }
    }

    /**
     * Get metric history
     */
    async getMetricHistory(metricType, timeRangeHours = 24) {
        try {
            const query = `
                SELECT value, unit, timestamp
                FROM performance_metrics
                WHERE metric_type = ?
                AND timestamp > DATE_SUB(NOW(), INTERVAL ? HOUR)
                ORDER BY timestamp DESC
            `;
            const [results] = await db.promise().query(query, [metricType, timeRangeHours]);
            return results;
        } catch (error) {
            logger.error('Error fetching metric history:', error);
            throw error;
        }
    }

    /**
     * Calculate system health score
     */
    async getSystemHealthScore() {
        try {
            const metrics = await this.getMetricsSummary(24);
            let healthScore = 100;

            // Check API response time (should be < 500ms)
            const apiTime = metrics.find(m => m.metric_type === 'api_response_time');
            if (apiTime && apiTime.avg_value > 500) {
                healthScore -= 20;
            }

            // Check error rate (should be < 1%)
            const errorRate = metrics.find(m => m.metric_type === 'error_rate');
            if (errorRate && errorRate.avg_value > 1) {
                healthScore -= 30;
            }

            // Check database latency (should be < 100ms)
            const dbLatency = metrics.find(m => m.metric_type === 'db_latency');
            if (dbLatency && dbLatency.avg_value > 100) {
                healthScore -= 15;
            }

            // Check WebSocket connections
            const wsConnections = metrics.find(m => m.metric_type === 'websocket_connections');
            if (wsConnections && wsConnections.avg_value === 0) {
                healthScore -= 25;
            }

            return {
                health_score: Math.max(0, healthScore),
                status: healthScore >= 80 ? 'Healthy' : healthScore >= 60 ? 'Degraded' : 'Critical',
                details: metrics
            };
        } catch (error) {
            logger.error('Error calculating system health:', error);
            throw error;
        }
    }

    /**
     * Get traffic metrics
     */
    async getTrafficMetrics(timeRangeHours = 24) {
        try {
            const query = `
                SELECT 
                    COUNT(DISTINCT signal_id) as active_signals,
                    AVG(CASE WHEN density_level = 'Low' THEN 1 ELSE 0 END) * 100 as low_traffic_percent,
                    AVG(CASE WHEN density_level = 'Medium' THEN 1 ELSE 0 END) * 100 as medium_traffic_percent,
                    AVG(CASE WHEN density_level = 'High' THEN 1 ELSE 0 END) * 100 as high_traffic_percent,
                    AVG(CASE WHEN density_level = 'Severe' THEN 1 ELSE 0 END) * 100 as severe_traffic_percent,
                    AVG(vehicle_count) as avg_vehicles
                FROM traffic_history
                WHERE recorded_at > DATE_SUB(NOW(), INTERVAL ? HOUR)
            `;
            const [results] = await db.promise().query(query, [timeRangeHours]);
            return results[0] || {};
        } catch (error) {
            logger.error('Error fetching traffic metrics:', error);
            throw error;
        }
    }

    /**
     * Get incident metrics
     */
    async getIncidentMetrics(timeRangeHours = 24) {
        try {
            const query = `
                SELECT 
                    COUNT(*) as total_incidents,
                    COUNT(CASE WHEN status = 'Resolved' THEN 1 END) as resolved_incidents,
                    COUNT(CASE WHEN status IN ('Reported', 'Acknowledged', 'In_Progress') THEN 1 END) as active_incidents,
                    AVG(CASE WHEN status = 'Resolved' THEN 
                        TIMESTAMPDIFF(MINUTE, reported_at, resolved_at) 
                    END) as avg_resolution_time_minutes,
                    ROUND(AVG(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) * 100, 2) as resolution_rate
                FROM incidents
                WHERE reported_at > DATE_SUB(NOW(), INTERVAL ? HOUR)
            `;
            const [results] = await db.promise().query(query, [timeRangeHours]);
            return results[0] || {};
        } catch (error) {
            logger.error('Error fetching incident metrics:', error);
            throw error;
        }
    }

    /**
     * Get API endpoint performance
     */
    async getApiPerformance(timeRangeHours = 1) {
        try {
            const query = `
                SELECT 
                    'GET_TRAFFIC' as endpoint,
                    AVG(value) as avg_response_time,
                    MAX(value) as max_response_time,
                    MIN(value) as min_response_time,
                    COUNT(*) as total_requests
                FROM performance_metrics
                WHERE metric_type = 'api_response_time_traffic'
                AND timestamp > DATE_SUB(NOW(), INTERVAL ? HOUR)
                UNION ALL
                SELECT 
                    'GET_INCIDENTS',
                    AVG(value),
                    MAX(value),
                    MIN(value),
                    COUNT(*)
                FROM performance_metrics
                WHERE metric_type = 'api_response_time_incidents'
                AND timestamp > DATE_SUB(NOW(), INTERVAL ? HOUR)
            `;
            const [results] = await db.promise().query(query, [timeRangeHours, timeRangeHours]);
            return results;
        } catch (error) {
            logger.error('Error fetching API performance:', error);
            throw error;
        }
    }

    /**
     * Cleanup old metrics
     */
    async cleanupOldMetrics(daysOld = 30) {
        try {
            const query = 'DELETE FROM performance_metrics WHERE timestamp < DATE_SUB(NOW(), INTERVAL ? DAY)';
            const [result] = await db.promise().query(query, [daysOld]);
            logger.info(`Cleaned up ${result.affectedRows} old metric records`);
            return result;
        } catch (error) {
            logger.error('Error cleaning up metrics:', error);
            throw error;
        }
    }
}

module.exports = new PerformanceMetricsService();
