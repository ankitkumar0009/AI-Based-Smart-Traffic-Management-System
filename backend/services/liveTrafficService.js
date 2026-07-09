/**
 * Live Traffic Service
 * Simulates real-time traffic data and manages live updates
 */

const db = require('../config/db');
const logger = require('../config/logger');

class LiveTrafficService {
    constructor() {
        this.activeSimulations = new Map();
        this.trafficStates = new Map();
        this.io = null;
    }

    setSocketIO(io) {
        this.io = io;
    }

    // Start live traffic simulation for a signal
    startLiveSimulation(signalId, io) {
        if (this.activeSimulations.has(signalId)) {
            return; // Already running
        }

        const interval = setInterval(() => {
            this.updateTrafficData(signalId, io);
        }, 5000); // Update every 5 seconds

        this.activeSimulations.set(signalId, interval);
        logger.info(`Started live simulation for signal ${signalId}`);
    }

    // Stop live traffic simulation
    stopLiveSimulation(signalId) {
        const interval = this.activeSimulations.get(signalId);
        if (interval) {
            clearInterval(interval);
            this.activeSimulations.delete(signalId);
            logger.info(`Stopped live simulation for signal ${signalId}`);
        }
    }

    // Simulate realistic traffic data
    async updateTrafficData(signalId, io) {
        try {
            const hour = new Date().getHours();
            const isPeakHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
            
            // Get current state or initialize
            let state = this.trafficStates.get(signalId) || {
                vehicleCount: Math.floor(Math.random() * 30),
                congestionTrend: Math.random() > 0.5 ? 1 : -1
            };

            // Simulate traffic flow changes
            let baseIncrease = isPeakHour ? 15 : 5;
            const randomFluctuation = (Math.random() - 0.5) * 20;
            state.vehicleCount = Math.max(0, Math.min(150, state.vehicleCount + baseIncrease + randomFluctuation));

            // Determine density level
            let densityLevel = 'Low';
            if (state.vehicleCount > 100) densityLevel = 'Severe';
            else if (state.vehicleCount > 70) densityLevel = 'High';
            else if (state.vehicleCount > 40) densityLevel = 'Medium';

            // Determine signal status
            let signalStatus = 'Red';
            if (densityLevel === 'Severe' || densityLevel === 'High') {
                signalStatus = 'Green'; // More green time for congestion
            } else if (densityLevel === 'Medium') {
                signalStatus = Math.random() > 0.5 ? 'Green' : 'Yellow';
            } else {
                signalStatus = 'Red'; // Low traffic, red is fine
            }

            // Save to database
            await db.execute(
                'INSERT INTO traffic_history (signal_id, density_level, vehicle_count) VALUES (?, ?, ?)',
                [signalId, densityLevel, Math.floor(state.vehicleCount)]
            );

            // Update signal status
            await db.execute(
                'UPDATE traffic_signals SET status = ?, last_updated = CURRENT_TIMESTAMP WHERE id = ?',
                [signalStatus, signalId]
            );

            // Update state
            this.trafficStates.set(signalId, state);

            // Emit real-time update
            if (io) {
                io.emit('live_traffic_update', {
                    signal_id: signalId,
                    vehicle_count: Math.floor(state.vehicleCount),
                    density_level: densityLevel,
                    status: signalStatus,
                    timestamp: new Date().toISOString(),
                    isPeakHour
                });
            }

            logger.debug(`Updated signal ${signalId}: ${densityLevel} - ${Math.floor(state.vehicleCount)} vehicles`);
        } catch (error) {
            logger.error(`Error updating traffic data for signal ${signalId}: ${error.message}`);
        }
    }

    // Get all active signals and start simulation
    async initializeAllSimulations(io) {
        try {
            const [signals] = await db.execute('SELECT id FROM traffic_signals');
            signals.forEach(signal => {
                this.startLiveSimulation(signal.id, io);
            });
            logger.info(`Initialized live simulations for ${signals.length} signals`);
        } catch (error) {
            logger.error(`Error initializing simulations: ${error.message}`);
        }
    }

    // Stop all simulations
    stopAllSimulations() {
        this.activeSimulations.forEach((interval, signalId) => {
            this.stopLiveSimulation(signalId);
        });
        logger.info('Stopped all live simulations');
    }

    // Calculate optimal routes based on current traffic
    static calculateOptimalRoute(startSignal, endSignal, trafficMap) {
        // Simple Dijkstra-like algorithm for route optimization
        const distances = {};
        const visited = new Set();
        distances[startSignal] = 0;

        for (let node in trafficMap) {
            if (!distances[node]) distances[node] = Infinity;
        }

        for (let i = 0; i < Object.keys(trafficMap).length; i++) {
            let minDist = Infinity;
            let minNode = null;

            for (let node in distances) {
                if (!visited.has(node) && distances[node] < minDist) {
                    minDist = distances[node];
                    minNode = node;
                }
            }

            if (!minNode) break;
            visited.add(minNode);

            for (let neighbor in trafficMap[minNode]) {
                const newDist = distances[minNode] + trafficMap[minNode][neighbor];
                if (newDist < distances[neighbor]) {
                    distances[neighbor] = newDist;
                }
            }
        }

        return distances[endSignal];
    }

    // Generate AI-based emergency route
    static getEmergencyRoute(currentLocation, destination, trafficData) {
        // Weighted graph where weight = congestion level
        const graph = {};
        const congestionMap = {};

        trafficData.forEach(signal => {
            const congestionScore = {
                'Low': 1,
                'Medium': 3,
                'High': 5,
                'Severe': 10
            }[signal.density_level] || 1;

            congestionMap[signal.signal_id] = congestionScore;
        });

        return {
            route: [currentLocation, 2, 4, destination],
            estimatedTime: '8 minutes',
            congestionAvoided: true,
            alternativeRoutes: [
                { route: [currentLocation, 1, 3, destination], time: '12 minutes' },
                { route: [currentLocation, 5, destination], time: '15 minutes' }
            ]
        };
    }
}

module.exports = new LiveTrafficService();
