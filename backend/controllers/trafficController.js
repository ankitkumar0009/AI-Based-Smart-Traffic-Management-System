const db = require('../config/db');
const logger = require('../config/logger');
const DSAService = require('../services/dsaService');

// AI Prediction & Optimization Service
class AITrafficService {
    // Predict congestion for next 15 minutes
    static predictCongestion(currentDensity, vehicleCount, timeOfDay) {
        const hour = new Date().getHours();
        const isPeakHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
        
        let prediction = {
            currentLevel: currentDensity,
            predictedLevel: 'Low',
            confidence: 0.85,
            recommendation: 'Normal Operation'
        };

        if (isPeakHour && vehicleCount > 80) {
            prediction.predictedLevel = 'Severe';
            prediction.confidence = 0.92;
            prediction.recommendation = 'Activate emergency optimization';
        } else if (vehicleCount > 100) {
            prediction.predictedLevel = 'High';
            prediction.confidence = 0.88;
            prediction.recommendation = 'Extend green signal duration';
        } else if (vehicleCount > 50) {
            prediction.predictedLevel = 'Medium';
            prediction.confidence = 0.80;
            prediction.recommendation = 'Normal signal cycling';
        }

        return prediction;
    }

    // Optimize signal timing based on traffic flow
    static optimizeSignalTiming(vehicleCount, currentDuration) {
        const baseGreenTime = 30; // seconds
        const maxGreenTime = 90;
        const minGreenTime = 15;

        let optimalDuration = baseGreenTime + Math.min(Math.floor(vehicleCount / 5), 60);
        optimalDuration = Math.max(minGreenTime, Math.min(optimalDuration, maxGreenTime));

        return {
            currentDuration,
            recommendedDuration: optimalDuration,
            flowOptimization: ((optimalDuration - currentDuration) / currentDuration * 100).toFixed(2) + '%',
            estimatedImprovement: Math.max(5, Math.min(30, Math.floor(vehicleCount / 10))) + '% faster flow'
        };
    }

    // Detect anomalies and suggest rerouting
    static detectAnomalies(trafficData) {
        const anomalies = [];
        
        trafficData.forEach((signal, index) => {
            if (signal.vehicleCount > 120) {
                anomalies.push({
                    signalId: signal.signal_id,
                    type: 'SEVERE_CONGESTION',
                    severity: 'Critical',
                    message: `Severe congestion detected at Signal ${signal.signal_id}`,
                    suggestion: 'Activate alternate route guidance'
                });
            } else if (signal.vehicleCount > 80 && signal.vehicleCount < 120) {
                anomalies.push({
                    signalId: signal.signal_id,
                    type: 'HIGH_CONGESTION',
                    severity: 'High',
                    message: `High traffic at Signal ${signal.signal_id}`,
                    suggestion: 'Consider alternate routes'
                });
            }
        });

        return anomalies;
    }
}

exports.getTrafficStatus = async (req, res) => {
    try {
        const [traffic] = await db.execute('SELECT * FROM traffic_history ORDER BY recorded_at DESC LIMIT 10');
        const [signals] = await db.execute('SELECT * FROM traffic_signals');
        
        const enrichedData = signals.map(signal => {
            const recent = traffic.find(t => t.signal_id === signal.id) || {};
            const prediction = AITrafficService.predictCongestion(
                recent.density_level || 'Low',
                recent.vehicle_count || 0
            );
            
            return {
                ...signal,
                ...recent,
                prediction,
                aiAnalysis: AITrafficService.detectAnomalies([recent])
            };
        });

        res.json(enrichedData);
    } catch (error) {
        logger.error(`getTrafficStatus Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.logTraffic = async (req, res) => {
    try {
        const { signal_id, density_level, vehicle_count } = req.body;
        
        const [result] = await db.execute(
            'INSERT INTO traffic_history (signal_id, density_level, vehicle_count) VALUES (?, ?, ?)',
            [signal_id, density_level, vehicle_count]
        );
        
        // Get signal optimization
        const [signals] = await db.execute('SELECT * FROM traffic_signals WHERE id = ?', [signal_id]);
        const currentSignal = signals[0];
        const optimization = AITrafficService.optimizeSignalTiming(vehicle_count, currentSignal.duration_seconds);
        
        // Emit Socket.IO event for Real-Time Dashboard
        const io = req.app.get('socketio');
        if (io) {
            io.emit('traffic_update', {
                signal_id,
                density_level,
                vehicle_count,
                optimization,
                timestamp: new Date().toISOString()
            });
        }

        res.status(201).json({
            message: 'Traffic logged',
            id: result.insertId,
            optimization,
            aiInsight: AITrafficService.predictCongestion(density_level, vehicle_count)
        });
    } catch (error) {
        logger.error(`logTraffic Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getSignals = async (req, res) => {
    try {
        const [signals] = await db.execute('SELECT * FROM traffic_signals');
        const [traffic] = await db.execute('SELECT * FROM traffic_history WHERE recorded_at > DATE_SUB(NOW(), INTERVAL 1 HOUR) ORDER BY recorded_at DESC');
        
        const enrichedSignals = signals.map(signal => {
            const latestTraffic = traffic.find(t => t.signal_id === signal.id);
            return {
                ...signal,
                currentDensity: latestTraffic?.density_level || 'Low',
                currentVehicles: latestTraffic?.vehicle_count || 0,
                lastUpdate: latestTraffic?.recorded_at || new Date().toISOString()
            };
        });
        
        res.json(enrichedSignals);
    } catch (error) {
        logger.error(`getSignals Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.updateSignal = async (req, res) => {
    try {
        const { status, duration_seconds } = req.body;
        const signalId = req.params.id;
        
        await db.execute(
            'UPDATE traffic_signals SET status = ?, duration_seconds = ?, last_updated = CURRENT_TIMESTAMP WHERE id = ?',
            [status, duration_seconds || 30, signalId]
        );
        
        // Emit Socket.IO event
        const io = req.app.get('socketio');
        if (io) {
            io.emit('signal_change', {
                signalId,
                status,
                duration_seconds,
                timestamp: new Date().toISOString()
            });
        }

        res.json({
            message: 'Signal updated successfully',
            signalId,
            status,
            duration_seconds
        });
    } catch (error) {
        logger.error(`updateSignal Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getAnomalies = async (req, res) => {
    try {
        const [traffic] = await db.execute(
            'SELECT * FROM traffic_history WHERE recorded_at > DATE_SUB(NOW(), INTERVAL 30 MINUTE) ORDER BY recorded_at DESC'
        );
        
        const anomalies = AITrafficService.detectAnomalies(traffic);
        
        // AI Route recommendations for emergency vehicles
        const mockGraph = {
            1: { 2: 2, 3: 5 },
            2: { 1: 2, 4: 3 },
            3: { 1: 5, 4: 2 },
            4: { 2: 3, 3: 2 }
        };
        
        let shortestPath = { path: [], distance: Infinity };
        if (Object.keys(mockGraph).length > 0) {
            shortestPath = DSAService.dijkstra(mockGraph, 1, 4);
        }

        res.json({
            anomalies,
            count: anomalies.length,
            emergencyRoute: {
                path: shortestPath.path,
                distance: shortestPath.distance,
                estimatedTime: Math.ceil(shortestPath.distance * 0.5) + ' mins'
            },
            recommendations: anomalies.map(a => a.suggestion)
        });
    } catch (error) {
        logger.error(`getAnomalies Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// New endpoints for live traffic
exports.getLiveTraffic = async (req, res) => {
    try {
        const [liveData] = await db.execute(`
            SELECT 
                ts.id,
                ts.status,
                ts.duration_seconds,
                ts.location_lat,
                ts.location_lng,
                th.density_level,
                th.vehicle_count,
                th.recorded_at,
                r.name as road_name
            FROM traffic_signals ts
            LEFT JOIN traffic_history th ON ts.id = th.signal_id
            LEFT JOIN Roads r ON ts.road_id = r.id
            WHERE th.recorded_at >= DATE_SUB(NOW(), INTERVAL 5 MINUTE)
            ORDER BY th.recorded_at DESC
        `);

        res.json({
            data: liveData,
            timestamp: new Date().toISOString(),
            count: liveData.length
        });
    } catch (error) {
        logger.error(`getLiveTraffic Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.predictTraffic = async (req, res) => {
    try {
        const { signal_id, hours_ahead } = req.body;
        const hoursAhead = hours_ahead || 1;

        const [historicalData] = await db.execute(
            'SELECT * FROM traffic_history WHERE signal_id = ? ORDER BY recorded_at DESC LIMIT 12',
            [signal_id]
        );

        // Simple time-series prediction
        const avgVehicles = historicalData.reduce((sum, d) => sum + (d.vehicle_count || 0), 0) / historicalData.length;
        const trend = historicalData.length > 1 
            ? (historicalData[0].vehicle_count - historicalData[historicalData.length - 1].vehicle_count) / historicalData.length
            : 0;

        const predictions = [];
        for (let i = 1; i <= hoursAhead; i++) {
            predictions.push({
                hour: i,
                predictedVehicles: Math.max(0, Math.floor(avgVehicles + (trend * i))),
                confidence: (0.95 - i * 0.05).toFixed(2),
                suggestedDuration: 30 + Math.floor((avgVehicles + trend * i) / 5)
            });
        }

        res.json({
            signal_id,
            predictions,
            baselineAverage: Math.floor(avgVehicles),
            trend: trend.toFixed(2)
        });
    } catch (error) {
        logger.error(`predictTraffic Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
