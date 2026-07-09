// Incident Routes
const express = require('express');
const router = express.Router();
const incidentController = require('../controllers/incidentController');
const { verifyToken } = require('../middleware/authMiddleware');

// POST create new incident
router.post('/', verifyToken, incidentController.createIncident);

// GET all incidents with filters
router.get('/', verifyToken, incidentController.getIncidents);

// GET active incidents
router.get('/active', verifyToken, incidentController.getActiveIncidents);

// GET nearby incidents
router.get('/nearby', verifyToken, incidentController.getNearbyIncidents);

// GET specific incident
router.get('/:id', verifyToken, incidentController.getIncidentById);

// PUT update incident status
router.put('/:id/status', verifyToken, incidentController.updateIncidentStatus);

// PUT assign incident
router.put('/:id/assign', verifyToken, incidentController.assignIncident);

// PUT resolve incident
router.put('/:id/resolve', verifyToken, incidentController.resolveIncident);

module.exports = router;
