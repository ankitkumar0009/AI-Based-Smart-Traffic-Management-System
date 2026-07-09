// Weather Service - Real-time weather data management
const db = require('../config/db');
const logger = require('../config/logger');

class WeatherService {
    /**
     * Get current weather for a location
     */
    async getCurrentWeather(latitude, longitude) {
        try {
            const query = `
                SELECT * FROM weather_data 
                WHERE location_lat = ? AND location_lng = ?
                ORDER BY recorded_at DESC LIMIT 1
            `;
            const [results] = await db.promise().query(query, [latitude, longitude]);
            return results[0] || null;
        } catch (error) {
            logger.error('Error fetching current weather:', error);
            throw error;
        }
    }

    /**
     * Record weather data
     */
    async recordWeather(lat, lng, weatherData) {
        try {
            const query = `
                INSERT INTO weather_data 
                (location_lat, location_lng, temperature, humidity, wind_speed, 
                 weather_condition, visibility_km, precipitation_mm) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `;
            const [result] = await db.promise().query(query, [
                lat, lng,
                weatherData.temperature,
                weatherData.humidity,
                weatherData.wind_speed,
                weatherData.condition,
                weatherData.visibility,
                weatherData.precipitation
            ]);
            return result;
        } catch (error) {
            logger.error('Error recording weather:', error);
            throw error;
        }
    }

    /**
     * Get weather forecast impact on traffic
     */
    async getWeatherImpactOnTraffic(latitude, longitude) {
        try {
            const weather = await this.getCurrentWeather(latitude, longitude);
            if (!weather) return { impact: 'Normal', recommendation: 'No weather alerts' };

            let impact = 'Normal';
            let recommendation = 'Safe driving conditions';

            if (weather.weather_condition === 'Heavy Rain' || weather.weather_condition === 'Thunderstorm') {
                impact = 'Severe';
                recommendation = 'Reduce speed, increase following distance. Expect congestion.';
            } else if (weather.weather_condition === 'Rain') {
                impact = 'Moderate';
                recommendation = 'Wet roads - drive with caution';
            } else if (weather.weather_condition === 'Fog') {
                impact = 'Severe';
                recommendation = 'Use low beam lights, reduce speed significantly';
            } else if (weather.weather_condition === 'Snow' || weather.weather_condition === 'Sleet') {
                impact = 'Severe';
                recommendation = 'Avoid unnecessary travel, use snow tires';
            } else if (weather.wind_speed > 50) {
                impact = 'Moderate';
                recommendation = 'Strong winds - watch for sudden wind gusts';
            }

            return { impact, recommendation, weather };
        } catch (error) {
            logger.error('Error calculating weather impact:', error);
            throw error;
        }
    }

    /**
     * Get historical weather data
     */
    async getWeatherHistory(latitude, longitude, hours = 24) {
        try {
            const query = `
                SELECT * FROM weather_data 
                WHERE location_lat = ? AND location_lng = ?
                AND recorded_at > DATE_SUB(NOW(), INTERVAL ? HOUR)
                ORDER BY recorded_at DESC
            `;
            const [results] = await db.promise().query(query, [latitude, longitude, hours]);
            return results;
        } catch (error) {
            logger.error('Error fetching weather history:', error);
            throw error;
        }
    }
}

module.exports = new WeatherService();
