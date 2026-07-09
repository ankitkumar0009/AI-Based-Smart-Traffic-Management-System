// Weather Controller
const weatherService = require('../services/weatherService');
const logger = require('../config/logger');

exports.getCurrentWeather = async (req, res) => {
    try {
        const { latitude, longitude } = req.query;
        if (!latitude || !longitude) {
            return res.status(400).json({ error: 'Latitude and longitude required' });
        }

        const weather = await weatherService.getCurrentWeather(latitude, longitude);
        res.json(weather || { message: 'No weather data available' });
    } catch (error) {
        logger.error('Error fetching weather:', error);
        res.status(500).json({ error: 'Failed to fetch weather data' });
    }
};

exports.recordWeather = async (req, res) => {
    try {
        const { latitude, longitude, temperature, humidity, wind_speed, condition, visibility, precipitation } = req.body;
        
        const result = await weatherService.recordWeather(latitude, longitude, {
            temperature, humidity, wind_speed, condition, visibility, precipitation
        });

        res.json({ success: true, message: 'Weather recorded', id: result.insertId });
    } catch (error) {
        logger.error('Error recording weather:', error);
        res.status(500).json({ error: 'Failed to record weather' });
    }
};

exports.getWeatherImpact = async (req, res) => {
    try {
        const { latitude, longitude } = req.query;
        if (!latitude || !longitude) {
            return res.status(400).json({ error: 'Latitude and longitude required' });
        }

        const impact = await weatherService.getWeatherImpactOnTraffic(latitude, longitude);
        res.json(impact);
    } catch (error) {
        logger.error('Error fetching weather impact:', error);
        res.status(500).json({ error: 'Failed to fetch weather impact' });
    }
};

exports.getWeatherHistory = async (req, res) => {
    try {
        const { latitude, longitude, hours = 24 } = req.query;
        if (!latitude || !longitude) {
            return res.status(400).json({ error: 'Latitude and longitude required' });
        }

        const history = await weatherService.getWeatherHistory(latitude, longitude, hours);
        res.json({ data: history, hours: parseInt(hours) });
    } catch (error) {
        logger.error('Error fetching weather history:', error);
        res.status(500).json({ error: 'Failed to fetch weather history' });
    }
};
