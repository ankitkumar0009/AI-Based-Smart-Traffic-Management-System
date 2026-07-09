// Incident Service - Incident management and tracking
const db = require('../config/db');
const logger = require('../config/logger');

class IncidentService {
    /**
     * Create a new incident
     */
    async createIncident(incidentData, userId) {
        try {
            const query = `
                INSERT INTO incidents 
                (road_id, incident_type, severity, location_lat, location_lng, description, reported_by, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'Reported')
            `;
            const [result] = await db.promise().query(query, [
                incidentData.road_id,
                incidentData.incident_type,
                incidentData.severity,
                incidentData.location_lat,
                incidentData.location_lng,
                incidentData.description,
                userId
            ]);

            // Log audit
            await this.auditAction(userId, 'Created Incident', 'incidents', result.insertId);

            return result;
        } catch (error) {
            logger.error('Error creating incident:', error);
            throw error;
        }
    }

    /**
     * Get all incidents with filters
     */
    async getIncidents(filters = {}) {
        try {
            let query = 'SELECT * FROM incidents WHERE 1=1';
            const params = [];

            if (filters.status) {
                query += ' AND status = ?';
                params.push(filters.status);
            }
            if (filters.severity) {
                query += ' AND severity = ?';
                params.push(filters.severity);
            }
            if (filters.incident_type) {
                query += ' AND incident_type = ?';
                params.push(filters.incident_type);
            }
            if (filters.road_id) {
                query += ' AND road_id = ?';
                params.push(filters.road_id);
            }

            query += ' ORDER BY reported_at DESC';

            const [results] = await db.promise().query(query, params);
            return results;
        } catch (error) {
            logger.error('Error fetching incidents:', error);
            throw error;
        }
    }

    /**
     * Get incident by ID
     */
    async getIncidentById(incidentId) {
        try {
            const query = 'SELECT * FROM incidents WHERE id = ?';
            const [results] = await db.promise().query(query, [incidentId]);
            return results[0] || null;
        } catch (error) {
            logger.error('Error fetching incident:', error);
            throw error;
        }
    }

    /**
     * Update incident status
     */
    async updateIncidentStatus(incidentId, status, userId) {
        try {
            const query = 'UPDATE incidents SET status = ?, updated_at = NOW() WHERE id = ?';
            const [result] = await db.promise().query(query, [status, incidentId]);

            // Log audit
            await this.auditAction(userId, `Updated Incident Status to ${status}`, 'incidents', incidentId);

            return result;
        } catch (error) {
            logger.error('Error updating incident status:', error);
            throw error;
        }
    }

    /**
     * Assign incident to user
     */
    async assignIncident(incidentId, assignedToUserId, userId) {
        try {
            const query = 'UPDATE incidents SET assigned_to = ?, status = "Acknowledged" WHERE id = ?';
            const [result] = await db.promise().query(query, [assignedToUserId, incidentId]);

            // Log audit
            await this.auditAction(userId, `Assigned Incident to User ${assignedToUserId}`, 'incidents', incidentId);

            return result;
        } catch (error) {
            logger.error('Error assigning incident:', error);
            throw error;
        }
    }

    /**
     * Resolve incident
     */
    async resolveIncident(incidentId, userId) {
        try {
            const query = 'UPDATE incidents SET status = "Resolved", resolved_at = NOW() WHERE id = ?';
            const [result] = await db.promise().query(query, [incidentId]);

            // Log audit
            await this.auditAction(userId, 'Resolved Incident', 'incidents', incidentId);

            return result;
        } catch (error) {
            logger.error('Error resolving incident:', error);
            throw error;
        }
    }

    /**
     * Get active incidents
     */
    async getActiveIncidents() {
        try {
            const query = `
                SELECT * FROM incidents 
                WHERE status IN ('Reported', 'Acknowledged', 'In_Progress')
                ORDER BY severity DESC, reported_at DESC
            `;
            const [results] = await db.promise().query(query);
            return results;
        } catch (error) {
            logger.error('Error fetching active incidents:', error);
            throw error;
        }
    }

    /**
     * Get incidents near location
     */
    async getIncidentsNearLocation(latitude, longitude, radiusKm = 5) {
        try {
            const query = `
                SELECT *, 
                (111.111 * DEGREES(ACOS(LEAST(1.0, COS(RADIANS(?)) * COS(RADIANS(location_lat)) *
                 COS(RADIANS(?) - RADIANS(location_lng)) + SIN(RADIANS(?)) * 
                 SIN(RADIANS(location_lat)))))) AS distance_km
                FROM incidents
                WHERE (111.111 * DEGREES(ACOS(LEAST(1.0, COS(RADIANS(?)) * COS(RADIANS(location_lat)) *
                 COS(RADIANS(?) - RADIANS(location_lng)) + SIN(RADIANS(?)) * 
                 SIN(RADIANS(location_lat)))))) <= ?
                AND status IN ('Reported', 'Acknowledged', 'In_Progress')
                ORDER BY distance_km ASC
            `;
            const [results] = await db.promise().query(query, 
                [latitude, longitude, latitude, latitude, longitude, latitude, radiusKm]);
            return results;
        } catch (error) {
            logger.error('Error fetching incidents near location:', error);
            throw error;
        }
    }

    /**
     * Audit action
     */
    async auditAction(userId, action, targetTable, targetId) {
        try {
            const query = 'INSERT INTO audit_logs (user_id, action, target_table, target_id) VALUES (?, ?, ?, ?)';
            await db.promise().query(query, [userId, action, targetTable, targetId]);
        } catch (error) {
            logger.warn('Error logging audit:', error);
        }
    }
}

module.exports = new IncidentService();
