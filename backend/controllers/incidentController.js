// Incident Controller
const incidentService = require('../services/incidentService');
const logger = require('../config/logger');

exports.createIncident = async (req, res) => {
    try {
        const { road_id, incident_type, severity, location_lat, location_lng, description } = req.body;
        const userId = req.user.id;

        const result = await incidentService.createIncident({
            road_id, incident_type, severity, location_lat, location_lng, description
        }, userId);

        res.json({ success: true, message: 'Incident created', id: result.insertId });
    } catch (error) {
        logger.error('Error creating incident:', error);
        res.status(500).json({ error: 'Failed to create incident' });
    }
};

exports.getIncidents = async (req, res) => {
    try {
        const filters = {
            status: req.query.status,
            severity: req.query.severity,
            incident_type: req.query.incident_type,
            road_id: req.query.road_id
        };

        const incidents = await incidentService.getIncidents(filters);
        res.json({ incidents, count: incidents.length });
    } catch (error) {
        logger.error('Error fetching incidents:', error);
        res.status(500).json({ error: 'Failed to fetch incidents' });
    }
};

exports.getIncidentById = async (req, res) => {
    try {
        const { id } = req.params;
        const incident = await incidentService.getIncidentById(id);

        if (!incident) {
            return res.status(404).json({ error: 'Incident not found' });
        }

        res.json(incident);
    } catch (error) {
        logger.error('Error fetching incident:', error);
        res.status(500).json({ error: 'Failed to fetch incident' });
    }
};

exports.updateIncidentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const userId = req.user.id;

        await incidentService.updateIncidentStatus(id, status, userId);
        res.json({ success: true, message: 'Incident status updated' });
    } catch (error) {
        logger.error('Error updating incident status:', error);
        res.status(500).json({ error: 'Failed to update incident' });
    }
};

exports.assignIncident = async (req, res) => {
    try {
        const { id } = req.params;
        const { assigned_to } = req.body;
        const userId = req.user.id;

        await incidentService.assignIncident(id, assigned_to, userId);
        res.json({ success: true, message: 'Incident assigned' });
    } catch (error) {
        logger.error('Error assigning incident:', error);
        res.status(500).json({ error: 'Failed to assign incident' });
    }
};

exports.resolveIncident = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        await incidentService.resolveIncident(id, userId);
        res.json({ success: true, message: 'Incident resolved' });
    } catch (error) {
        logger.error('Error resolving incident:', error);
        res.status(500).json({ error: 'Failed to resolve incident' });
    }
};

exports.getActiveIncidents = async (req, res) => {
    try {
        const incidents = await incidentService.getActiveIncidents();
        res.json({ incidents, count: incidents.length });
    } catch (error) {
        logger.error('Error fetching active incidents:', error);
        res.status(500).json({ error: 'Failed to fetch active incidents' });
    }
};

exports.getNearbyIncidents = async (req, res) => {
    try {
        const { latitude, longitude, radius = 5 } = req.query;
        if (!latitude || !longitude) {
            return res.status(400).json({ error: 'Latitude and longitude required' });
        }

        const incidents = await incidentService.getIncidentsNearLocation(latitude, longitude, radius);
        res.json({ incidents, count: incidents.length, radius: parseFloat(radius) });
    } catch (error) {
        logger.error('Error fetching nearby incidents:', error);
        res.status(500).json({ error: 'Failed to fetch nearby incidents' });
    }
};
