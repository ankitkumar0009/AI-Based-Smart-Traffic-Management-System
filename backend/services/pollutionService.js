// Pollution Service - Air quality and pollution monitoring
const db = require('../config/db');
const logger = require('../config/logger');

class PollutionService {
    /**
     * Get current pollution data for a location
     */
    async getPollutionData(latitude, longitude) {
        try {
            const query = `
                SELECT * FROM pollution_data 
                WHERE location_lat = ? AND location_lng = ?
                ORDER BY recorded_at DESC LIMIT 1
            `;
            const [results] = await db.promise().query(query, [latitude, longitude]);
            return results[0] || null;
        } catch (error) {
            logger.error('Error fetching pollution data:', error);
            throw error;
        }
    }

    /**
     * Record pollution data
     */
    async recordPollution(lat, lng, pollutionData) {
        try {
            const aqi = pollutionData.aqi || this.calculateAQI(pollutionData);
            const pollutionLevel = this.calculatePollutionLevel(aqi);

            const query = `
                INSERT INTO pollution_data 
                (location_lat, location_lng, aqi, pm25, pm10, no2, so2, co, o3, pollution_level) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            const [result] = await db.promise().query(query, [
                lat, lng, aqi,
                pollutionData.pm25 || 0,
                pollutionData.pm10 || 0,
                pollutionData.no2 || 0,
                pollutionData.so2 || 0,
                pollutionData.co || 0,
                pollutionData.o3 || 0,
                pollutionLevel
            ]);
            return result;
        } catch (error) {
            logger.error('Error recording pollution data:', error);
            throw error;
        }
    }

    /**
     * Calculate AQI from pollutant concentrations
     */
    calculateAQI(pollutants) {
        // Simplified AQI calculation
        const pm25 = pollutants.pm25 || 0;
        const pm10 = pollutants.pm10 || 0;
        const no2 = pollutants.no2 || 0;

        // WHO guidelines
        const aqi = Math.max(
            (pm25 / 12) * 100,
            (pm10 / 50) * 100,
            (no2 / 40) * 100
        );

        return Math.min(500, Math.round(aqi));
    }

    /**
     * Determine pollution level from AQI
     */
    calculatePollutionLevel(aqi) {
        if (aqi <= 50) return 'Good';
        if (aqi <= 100) return 'Moderate';
        if (aqi <= 150) return 'Unhealthy_For_Sensitive';
        if (aqi <= 200) return 'Unhealthy';
        if (aqi <= 300) return 'Very_Unhealthy';
        return 'Hazardous';
    }

    /**
     * Get pollution health impact
     */
    async getPollutionHealthImpact(latitude, longitude) {
        try {
            const pollution = await this.getPollutionData(latitude, longitude);
            if (!pollution) return { level: 'Unknown', health_advice: 'No data available' };

            const healthAdvice = {
                'Good': 'Air quality is satisfactory. Enjoy outdoor activities!',
                'Moderate': 'Air quality is acceptable. Sensitive individuals should limit outdoor exertion.',
                'Unhealthy_For_Sensitive': 'Sensitive groups should avoid outdoor activities. Others can continue.',
                'Unhealthy': 'Avoid outdoor activities. Everyone should wear masks if going outside.',
                'Very_Unhealthy': 'Avoid all outdoor activities. Stay indoors with HEPA filtration.',
                'Hazardous': 'Emergency conditions. Remain indoors and keep activity levels low.'
            };

            return {
                level: pollution.pollution_level,
                aqi: pollution.aqi,
                health_advice: healthAdvice[pollution.pollution_level],
                components: {
                    pm25: pollution.pm25,
                    pm10: pollution.pm10,
                    no2: pollution.no2,
                    so2: pollution.so2,
                    co: pollution.co,
                    o3: pollution.o3
                }
            };
        } catch (error) {
            logger.error('Error getting pollution health impact:', error);
            throw error;
        }
    }

    /**
     * Get pollution data for all locations
     */
    async getAllPollutionData() {
        try {
            const query = `
                SELECT DISTINCT 
                    location_lat, 
                    location_lng, 
                    (SELECT * FROM pollution_data pd2 
                     WHERE pd2.location_lat = pd1.location_lat 
                     AND pd2.location_lng = pd1.location_lng 
                     ORDER BY recorded_at DESC LIMIT 1) as latest
                FROM pollution_data pd1
                ORDER BY recorded_at DESC
            `;
            // Simplified query
            const query2 = `
                SELECT * FROM (
                    SELECT * FROM pollution_data 
                    ORDER BY recorded_at DESC
                ) sub
                GROUP BY location_lat, location_lng
            `;
            const [results] = await db.promise().query(query2);
            return results;
        } catch (error) {
            logger.error('Error fetching all pollution data:', error);
            throw error;
        }
    }
}

module.exports = new PollutionService();
