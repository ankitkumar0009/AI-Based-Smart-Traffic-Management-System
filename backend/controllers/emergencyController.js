const db = require('../config/db');
const logger = require('../config/logger');
const liveTrafficService = require('../services/liveTrafficService');
const DSAService = require('../services/dsaService');

exports.requestEmergencyRoute = async (req, res) => {
    try {
        const { vehicle_type, current_location_lat, current_location_lng, destination_lat, destination_lng, priority } = req.body;

        if (!vehicle_type || !destination_lat || !destination_lng) {
            return res.status(400).json({ message: 'Missing required parameters' });
        }

        // Get all current traffic data
        const [trafficData] = await db.execute(`
            SELECT ts.id as signal_id, th.density_level, th.vehicle_count, 
                   ts.location_lat, ts.location_lng, r.name
            FROM traffic_signals ts
            LEFT JOIN traffic_history th ON ts.id = th.signal_id
            LEFT JOIN Roads r ON ts.road_id = r.id
            WHERE th.recorded_at >= DATE_SUB(NOW(), INTERVAL 5 MINUTE)
            ORDER BY th.recorded_at DESC
        `);

        // Calculate emergency route avoiding congestion
        const emergencyRoute = liveTrafficService.getEmergencyRoute(
            1,
            parseInt(destination_lat),
            trafficData
        );

        // Create emergency vehicle entry
        const [result] = await db.execute(
            'INSERT INTO emergency_vehicles (type, priority, is_active, current_lat, current_lng) VALUES (?, ?, TRUE, ?, ?)',
            [vehicle_type, priority || 1, current_location_lat, current_location_lng]
        );

        // Emit emergency alert through Socket.IO
        const io = req.app.get('socketio');
        if (io) {
            io.emit('emergency_alert', {
                vehicle_id: result.insertId,
                vehicle_type,
                priority,
                route: emergencyRoute.route,
                estimatedTime: emergencyRoute.estimatedTime,
                timestamp: new Date().toISOString()
            });

            // Activate green signals along the route
            emergencyRoute.route.forEach(signalId => {
                io.emit('emergency_signal_override', {
                    signal_id: signalId,
                    status: 'Green',
                    duration: 60,
                    reason: `Emergency ${vehicle_type} routing`
                });
            });
        }

        // Update all signals on the route to green
        for (const signalId of emergencyRoute.route) {
            await db.execute(
                'UPDATE traffic_signals SET status = "Green", duration_seconds = 60 WHERE id = ?',
                [signalId]
            );
        }

        res.status(201).json({
            vehicle_id: result.insertId,
            message: 'Emergency route activated',
            route: emergencyRoute.route,
            estimatedTime: emergencyRoute.estimatedTime,
            signalsAffected: emergencyRoute.route.length,
            congestionAvoided: true
        });
    } catch (error) {
        logger.error(`requestEmergencyRoute Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getEmergencyVehicles = async (req, res) => {
    try {
        const [vehicles] = await db.execute(
            'SELECT * FROM emergency_vehicles WHERE is_active = TRUE ORDER BY priority ASC, last_updated DESC'
        );

        res.json({
            activeVehicles: vehicles.length,
            vehicles
        });
    } catch (error) {
        logger.error(`getEmergencyVehicles Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.completeEmergency = async (req, res) => {
    try {
        const { vehicle_id } = req.params;

        const [result] = await db.execute(
            'UPDATE emergency_vehicles SET is_active = FALSE, last_updated = CURRENT_TIMESTAMP WHERE id = ?',
            [vehicle_id]
        );

        // Emit emergency complete event
        const io = req.app.get('socketio');
        if (io) {
            io.emit('emergency_complete', {
                vehicle_id,
                timestamp: new Date().toISOString()
            });
        }

        res.json({
            message: 'Emergency completed',
            vehicle_id
        });
    } catch (error) {
        logger.error(`completeEmergency Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getOptimalRoute = async (req, res) => {
    try {
        const { start_signal, end_signal } = req.body;

        if (!start_signal || !end_signal) {
            return res.status(400).json({ message: 'Start and end signal IDs required' });
        }

        // Get current traffic data
        const [trafficData] = await db.execute(
            'SELECT signal_id, vehicle_count FROM traffic_history WHERE recorded_at >= DATE_SUB(NOW(), INTERVAL 5 MINUTE) ORDER BY recorded_at DESC'
        );

        // Build traffic-weighted graph
        const graph = {};
        trafficData.forEach(traffic => {
            if (!graph[traffic.signal_id]) {
                graph[traffic.signal_id] = {};
            }
            // Weight is based on vehicle count (more vehicles = higher cost)
            graph[traffic.signal_id].weight = traffic.vehicle_count;
        });

        // Use Dijkstra to find optimal route
        const optimalPath = DSAService.dijkstra(graph, start_signal, end_signal);

        res.json({
            startSignal: start_signal,
            endSignal: end_signal,
            optimalRoute: optimalPath.path,
            totalDistance: optimalPath.distance,
            estimatedTime: Math.ceil(optimalPath.distance * 0.3) + ' minutes',
            congestionLevel: optimalPath.distance > 50 ? 'High' : 'Low'
        });
    } catch (error) {
        logger.error(`getOptimalRoute Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
