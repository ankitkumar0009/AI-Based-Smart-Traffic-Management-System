// Vehicle Tracking Service - Real-time vehicle location tracking
const db = require('../config/db');
const logger = require('../config/logger');

class VehicleTrackingService {
    /**
     * Update vehicle location
     */
    async updateVehicleLocation(vehicleId, latitude, longitude, speed, heading, altitude) {
        try {
            const query = `
                INSERT INTO vehicle_tracking 
                (vehicle_id, location_lat, location_lng, speed_kmh, heading, altitude, accuracy)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `;
            const [result] = await db.promise().query(query, [
                vehicleId, latitude, longitude, speed, heading, altitude, 5.0 // 5m accuracy
            ]);
            return result;
        } catch (error) {
            logger.error('Error updating vehicle location:', error);
            throw error;
        }
    }

    /**
     * Get current vehicle location
     */
    async getCurrentLocation(vehicleId) {
        try {
            const query = `
                SELECT * FROM vehicle_tracking 
                WHERE vehicle_id = ? 
                ORDER BY tracking_timestamp DESC LIMIT 1
            `;
            const [results] = await db.promise().query(query, [vehicleId]);
            return results[0] || null;
        } catch (error) {
            logger.error('Error fetching vehicle location:', error);
            throw error;
        }
    }

    /**
     * Get vehicle tracking history
     */
    async getTrackingHistory(vehicleId, hours = 24) {
        try {
            const query = `
                SELECT * FROM vehicle_tracking 
                WHERE vehicle_id = ? 
                AND tracking_timestamp > DATE_SUB(NOW(), INTERVAL ? HOUR)
                ORDER BY tracking_timestamp DESC
            `;
            const [results] = await db.promise().query(query, [vehicleId, hours]);
            return results;
        } catch (error) {
            logger.error('Error fetching tracking history:', error);
            throw error;
        }
    }

    /**
     * Get all active vehicles on map
     */
    async getActiveVehicles() {
        try {
            const query = `
                SELECT v.id, v.license_plate, v.type, vt.location_lat, vt.location_lng, 
                       vt.speed_kmh, vt.heading, vt.tracking_timestamp
                FROM Vehicles v
                LEFT JOIN vehicle_tracking vt ON v.id = vt.vehicle_id
                WHERE vt.tracking_timestamp > DATE_SUB(NOW(), INTERVAL 5 MINUTE)
                ORDER BY vt.tracking_timestamp DESC
            `;
            const [results] = await db.promise().query(query);
            return results;
        } catch (error) {
            logger.error('Error fetching active vehicles:', error);
            throw error;
        }
    }

    /**
     * Calculate distance traveled
     */
    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    /**
     * Get journey statistics
     */
    async getJourneyStats(vehicleId, hours = 24) {
        try {
            const tracking = await this.getTrackingHistory(vehicleId, hours);
            
            if (tracking.length === 0) {
                return { distance: 0, avg_speed: 0, max_speed: 0, duration: 0 };
            }

            let totalDistance = 0;
            let totalSpeed = 0;
            let maxSpeed = 0;

            for (let i = 0; i < tracking.length - 1; i++) {
                const distance = this.calculateDistance(
                    tracking[i].location_lat, tracking[i].location_lng,
                    tracking[i + 1].location_lat, tracking[i + 1].location_lng
                );
                totalDistance += distance;
                totalSpeed += tracking[i].speed_kmh;
                maxSpeed = Math.max(maxSpeed, tracking[i].speed_kmh);
            }

            const avgSpeed = tracking.length > 0 ? totalSpeed / tracking.length : 0;
            const duration = (tracking[0].tracking_timestamp - tracking[tracking.length - 1].tracking_timestamp) / 1000 / 60; // minutes

            return {
                distance: parseFloat(totalDistance.toFixed(2)),
                avg_speed: parseFloat(avgSpeed.toFixed(2)),
                max_speed: maxSpeed,
                duration: parseFloat(duration.toFixed(2)),
                data_points: tracking.length
            };
        } catch (error) {
            logger.error('Error calculating journey stats:', error);
            throw error;
        }
    }

    /**
     * Get vehicles in specific area
     */
    async getVehiclesInArea(centerLat, centerLng, radiusKm = 5) {
        try {
            const query = `
                SELECT v.id, v.license_plate, v.type, vt.location_lat, vt.location_lng,
                       vt.speed_kmh, vt.heading,
                       (111.111 * DEGREES(ACOS(LEAST(1.0, COS(RADIANS(?)) * COS(RADIANS(vt.location_lat)) *
                        COS(RADIANS(?) - RADIANS(vt.location_lng)) + SIN(RADIANS(?)) * 
                        SIN(RADIANS(vt.location_lat)))))) AS distance_km
                FROM Vehicles v
                LEFT JOIN vehicle_tracking vt ON v.id = vt.vehicle_id
                WHERE vt.tracking_timestamp > DATE_SUB(NOW(), INTERVAL 5 MINUTE)
                AND (111.111 * DEGREES(ACOS(LEAST(1.0, COS(RADIANS(?)) * COS(RADIANS(vt.location_lat)) *
                        COS(RADIANS(?) - RADIANS(vt.location_lng)) + SIN(RADIANS(?)) * 
                        SIN(RADIANS(vt.location_lat)))))) <= ?
                ORDER BY distance_km ASC
            `;
            const [results] = await db.promise().query(query, 
                [centerLat, centerLng, centerLat, centerLat, centerLng, centerLat, radiusKm]);
            return results;
        } catch (error) {
            logger.error('Error fetching vehicles in area:', error);
            throw error;
        }
    }
}

module.exports = new VehicleTrackingService();
