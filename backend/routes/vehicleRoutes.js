const express = require('express');
const router = express.Router();
const { getVehicles, createVehicle, updateVehicle, deleteVehicle } = require('../controllers/vehicleController');
const { verifyToken, isAdmin, isPoliceOrAdmin } = require('../middleware/authMiddleware');

router.route('/')
    .get(verifyToken, getVehicles)
    .post(verifyToken, isPoliceOrAdmin, createVehicle);

router.route('/:id')
    .put(verifyToken, isPoliceOrAdmin, updateVehicle)
    .delete(verifyToken, isAdmin, deleteVehicle);

module.exports = router;
