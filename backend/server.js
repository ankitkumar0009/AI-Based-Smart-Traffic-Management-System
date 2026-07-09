const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');

const logger = require('./config/logger');
const securityMiddleware = require('./middleware/securityMiddleware');
const { apiLimiter } = require('./middleware/rateLimiter');
const setupSwagger = require('./config/swagger');
const liveTrafficService = require('./services/liveTrafficService');

dotenv.config();

const app = express();
const server = http.createServer(app);

// Socket.io configuration for real-time dashboard
const io = new Server(server, {
    cors: {
        origin: '*', // Adjust for production
        methods: ['GET', 'POST']
    }
});

// Middleware
securityMiddleware(app);
app.use(cors());
app.use(express.json());
app.use(apiLimiter); // Apply rate limiter to all requests

// Request Logger Middleware (using Winston via morgan or custom)
app.use((req, res, next) => {
    logger.info(`Incoming Request: ${req.method} ${req.url}`, { ip: req.ip });
    next();
});

// Setup Swagger API Documentation
setupSwagger(app);

// Import Routes
const authRoutes = require('./routes/authRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const trafficRoutes = require('./routes/trafficRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const emergencyRoutes = require('./routes/emergencyRoutes');
const weatherRoutes = require('./routes/weatherRoutes');
const pollutionRoutes = require('./routes/pollutionRoutes');
const incidentRoutes = require('./routes/incidentRoutes');
const vehicleTrackingRoutes = require('./routes/vehicleTrackingRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const userManagementRoutes = require('./routes/userManagementRoutes');
const performanceRoutes = require('./routes/performanceRoutes');

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/traffic', trafficRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/pollution', pollutionRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/tracking', vehicleTrackingRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/users', userManagementRoutes);
app.use('/api/performance', performanceRoutes);

// Health Check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'AI Smart Traffic API is running.' });
});

// Global Error Handler
app.use((err, req, res, next) => {
    logger.error(`Error: ${err.message}`, { stack: err.stack });
    res.status(500).json({ error: 'Something went wrong!', details: err.message });
});

// Socket.io connection handling
io.on('connection', (socket) => {
    logger.info(`New client connected: ${socket.id}`);
    
    // Handle live traffic subscription
    socket.on('subscribe_live_traffic', () => {
        socket.join('live_traffic_room');
        logger.info(`Client ${socket.id} subscribed to live traffic`);
    });

    // Handle emergency alerts subscription
    socket.on('subscribe_emergency', () => {
        socket.join('emergency_room');
        logger.info(`Client ${socket.id} subscribed to emergency alerts`);
    });

    // Handle AI predictions subscription
    socket.on('subscribe_ai_predictions', () => {
        socket.join('ai_predictions_room');
        logger.info(`Client ${socket.id} subscribed to AI predictions`);
    });

    // Listen for manual traffic updates from clients (e.g., sensor data)
    socket.on('traffic_sensor_data', (data) => {
        logger.info(`Traffic sensor data received: Signal ${data.signal_id}`);
        io.emit('traffic_update', data);
    });

    // Listen for signal control commands (admin only)
    socket.on('control_signal', (data) => {
        logger.info(`Signal control command: Signal ${data.signal_id} -> ${data.status}`);
        io.emit('signal_change', data);
    });

    socket.on('disconnect', () => {
        logger.info(`Client disconnected: ${socket.id}`);
    });
});

// Attach io to app to use it in controllers
app.set('socketio', io);

// Initialize live traffic service
liveTrafficService.setSocketIO(io);

const PORT = process.env.PORT || 5000;

server.listen(PORT, async () => {
    logger.info(`Server running on port ${PORT}`);
    console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
    
    // Start live traffic simulations after server starts
    await liveTrafficService.initializeAllSimulations(io);
    console.log('Live traffic simulations initialized');
});
