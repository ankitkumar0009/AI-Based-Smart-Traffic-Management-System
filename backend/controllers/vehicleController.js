const db = require('../config/db');

// @desc    Get all vehicles
// @route   GET /api/vehicles
exports.getVehicles = async (req, res) => {
    try {
        const [vehicles] = await db.execute('SELECT * FROM Vehicles');
        res.json(vehicles);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Register a new vehicle
// @route   POST /api/vehicles
exports.createVehicle = async (req, res) => {
    try {
        const { user_id, license_plate, type, registration_date } = req.body;
        const [result] = await db.execute(
            'INSERT INTO Vehicles (user_id, license_plate, type, registration_date) VALUES (?, ?, ?, ?)',
            [user_id, license_plate, type, registration_date]
        );
        res.status(201).json({ message: 'Vehicle registered', id: result.insertId });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update vehicle
// @route   PUT /api/vehicles/:id
exports.updateVehicle = async (req, res) => {
    try {
        const { type } = req.body;
        await db.execute('UPDATE Vehicles SET type = ? WHERE id = ?', [type, req.params.id]);
        res.json({ message: 'Vehicle updated' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete vehicle
// @route   DELETE /api/vehicles/:id
exports.deleteVehicle = async (req, res) => {
    try {
        await db.execute('DELETE FROM Vehicles WHERE id = ?', [req.params.id]);
        res.json({ message: 'Vehicle deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
