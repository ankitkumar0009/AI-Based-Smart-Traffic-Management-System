// Pollution Controller
const pollutionService = require('../services/pollutionService');
const logger = require('../config/logger');

exports.getPollutionData = async (req, res) => {
    try {
        const { latitude, longitude } = req.query;
        if (!latitude || !longitude) {
            return res.status(400).json({ error: 'Latitude and longitude required' });
        }

        const pollution = await pollutionService.getPollutionData(latitude, longitude);
        res.json(pollution || { message: 'No pollution data available' });
    } catch (error) {
        logger.error('Error fetching pollution data:', error);
        res.status(500).json({ error: 'Failed to fetch pollution data' });
    }
};

exports.recordPollution = async (req, res) => {
    try {
        const { latitude, longitude, pm25, pm10, no2, so2, co, o3, aqi } = req.body;
        
        const result = await pollutionService.recordPollution(latitude, longitude, {
            pm25, pm10, no2, so2, co, o3, aqi
        });

        res.json({ success: true, message: 'Pollution data recorded', id: result.insertId });
    } catch (error) {
        logger.error('Error recording pollution:', error);
        res.status(500).json({ error: 'Failed to record pollution data' });
    }
};

exports.getHealthImpact = async (req, res) => {
    try {
        const { latitude, longitude } = req.query;
        if (!latitude || !longitude) {
            return res.status(400).json({ error: 'Latitude and longitude required' });
        }

        const impact = await pollutionService.getPollutionHealthImpact(latitude, longitude);
        res.json(impact);
    } catch (error) {
        logger.error('Error fetching health impact:', error);
        res.status(500).json({ error: 'Failed to fetch health impact' });
    }
};

exports.getAllPollutionData = async (req, res) => {
    try {
        const data = await pollutionService.getAllPollutionData();
        res.json({ data, count: data.length });
    } catch (error) {
        logger.error('Error fetching all pollution data:', error);
        res.status(500).json({ error: 'Failed to fetch pollution data' });
    }
};

exports.getPollutionMap = async (req, res) => {
    try {
        const data = await pollutionService.getAllPollutionData();
        
        // Format for map visualization
        const mapData = data.map(item => ({
            latitude: item.location_lat,
            longitude: item.location_lng,
            aqi: item.aqi,
            level: item.pollution_level,
            severity_color: this.getAQIColor(item.aqi)
        }));

        res.json({ locations: mapData, count: mapData.length });
    } catch (error) {
        logger.error('Error fetching pollution map:', error);
        res.status(500).json({ error: 'Failed to fetch pollution map' });
    }
};

exports.getAQIColor = (aqi) => {
    if (aqi <= 50) return '#00E400';      // Green
    if (aqi <= 100) return '#FFFF00';     // Yellow
    if (aqi <= 150) return '#FF7E00';     // Orange
    if (aqi <= 200) return '#FF0000';     // Red
    if (aqi <= 300) return '#8F3F97';     // Purple
    return '#7E0023';                     // Maroon
};
