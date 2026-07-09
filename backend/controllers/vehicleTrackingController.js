// Vehicle Tracking Controller
const vehicleTrackingService = require('../services/vehicleTrackingService');
const logger = require('../config/logger');

exports.updateVehicleLocation = async (req, res) => {
    try {
        const { vehicle_id, latitude, longitude, speed, heading, altitude } = req.body;
        
        if (!vehicle_id || !latitude || !longitude) {
            return res.status(400).json({ error: 'vehicle_id, latitude, longitude required' });
        }

        const result = await vehicleTrackingService.updateVehicleLocation(
            vehicle_id, latitude, longitude, speed || 0, heading || 0, altitude || 0
        );

        res.json({ success: true, message: 'Location updated', id: result.insertId });
    } catch (error) {
        logger.error('Error updating vehicle location:', error);
        res.status(500).json({ error: 'Failed to update location' });
    }
};

exports.getCurrentLocation = async (req, res) => {
    try {
        const { vehicle_id } = req.params;
        const location = await vehicleTrackingService.getCurrentLocation(vehicle_id);

        if (!location) {
            return res.status(404).json({ error: 'No location data found' });
        }

        res.json(location);
    } catch (error) {
        logger.error('Error fetching current location:', error);
        res.status(500).json({ error: 'Failed to fetch location' });
    }
};

exports.getTrackingHistory = async (req, res) => {
    try {
        const { vehicle_id } = req.params;
        const { hours = 24 } = req.query;

        const history = await vehicleTrackingService.getTrackingHistory(vehicle_id, hours);
        res.json({ data: history, count: history.length, hours: parseInt(hours) });
    } catch (error) {
        logger.error('Error fetching tracking history:', error);
        res.status(500).json({ error: 'Failed to fetch tracking history' });
    }
};

exports.getActiveVehicles = async (req, res) => {
    try {
        const vehicles = await vehicleTrackingService.getActiveVehicles();
        res.json({ vehicles, count: vehicles.length });
    } catch (error) {
        logger.error('Error fetching active vehicles:', error);
        res.status(500).json({ error: 'Failed to fetch active vehicles' });
    }
};

exports.getJourneyStats = async (req, res) => {
    try {
        const { vehicle_id } = req.params;
        const { hours = 24 } = req.query;

        const stats = await vehicleTrackingService.getJourneyStats(vehicle_id, hours);
        res.json({ ...stats, hours: parseInt(hours) });
    } catch (error) {
        logger.error('Error fetching journey stats:', error);
        res.status(500).json({ error: 'Failed to fetch journey stats' });
    }
};

exports.getVehiclesInArea = async (req, res) => {
    try {
        const { latitude, longitude, radius = 5 } = req.query;

        if (!latitude || !longitude) {
            return res.status(400).json({ error: 'Latitude and longitude required' });
        }

        const vehicles = await vehicleTrackingService.getVehiclesInArea(latitude, longitude, radius);
        res.json({ vehicles, count: vehicles.length, radius: parseFloat(radius) });
    } catch (error) {
        logger.error('Error fetching vehicles in area:', error);
        res.status(500).json({ error: 'Failed to fetch vehicles in area' });
    }
};

exports.getVehicleMap = async (req, res) => {
    try {
        const vehicles = await vehicleTrackingService.getActiveVehicles();

        const mapData = vehicles.map(v => ({
            id: v.id,
            license_plate: v.license_plate,
            type: v.type,
            latitude: v.location_lat,
            longitude: v.location_lng,
            speed_kmh: v.speed_kmh,
            heading: v.heading,
            timestamp: v.tracking_timestamp
        }));

        res.json({ vehicles: mapData, count: mapData.length });
    } catch (error) {
        logger.error('Error fetching vehicle map:', error);
        res.status(500).json({ error: 'Failed to fetch vehicle map' });
    }
};
