const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const logger = require('../config/logger');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_smart_traffic';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'super_secret_refresh_key_smart_traffic';

const generateAccessToken = (id, role) => {
    return jwt.sign({ id, role }, JWT_SECRET, { expiresIn: '15m' }); // Short lived
};

const generateRefreshToken = (id, role) => {
    return jwt.sign({ id, role }, REFRESH_SECRET, { expiresIn: '7d' }); // Long lived
};

const logLoginAttempt = async (userId, ipAddress, deviceInfo, status) => {
    try {
        await db.execute(
            'INSERT INTO login_logs (user_id, ip_address, device_info, status) VALUES (?, ?, ?, ?)',
            [userId, ipAddress, deviceInfo, status]
        );
    } catch (error) {
        logger.error(`Failed to log login attempt for user ${userId}: ${error.message}`);
    }
};

exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please provide all fields' });
        }

        const [existing] = await db.execute('SELECT * FROM Users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const userRole = 'Admin'; // Automatically give Admin permissions

        const [result] = await db.execute(
            'INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, userRole]
        );

        res.status(201).json({
            message: 'User registered successfully',
            user: { id: result.insertId, name, email, role: userRole }
        });
    } catch (error) {
        logger.error(`Register Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const ipAddress = req.ip || req.connection.remoteAddress;
        const deviceInfo = req.headers['user-agent'] || 'Unknown';

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        const [users] = await db.execute('SELECT * FROM Users WHERE email = ?', [email]);
        
        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = users[0];

        // Check if account is locked
        if (user.status === 'Locked') {
            await logLoginAttempt(user.id, ipAddress, deviceInfo, 'Failed');
            return res.status(403).json({ message: 'Account is locked due to multiple failed login attempts. Please contact admin.' });
        }
        if (user.status === 'Suspended') {
            await logLoginAttempt(user.id, ipAddress, deviceInfo, 'Failed');
            return res.status(403).json({ message: 'Account is suspended.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            // Increment failed login attempts
            const newFailedAttempts = user.failed_login_attempts + 1;
            let newStatus = user.status;
            
            if (newFailedAttempts >= 5) {
                newStatus = 'Locked';
                logger.warn(`Account locked for user ${user.email} due to 5 failed attempts`);
            }
            
            await db.execute('UPDATE Users SET failed_login_attempts = ?, status = ? WHERE id = ?', [newFailedAttempts, newStatus, user.id]);
            await logLoginAttempt(user.id, ipAddress, deviceInfo, 'Failed');

            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Successful Login
        await db.execute('UPDATE Users SET failed_login_attempts = 0, last_login = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);
        await logLoginAttempt(user.id, ipAddress, deviceInfo, 'Success');

        const accessToken = generateAccessToken(user.id, user.role);
        const refreshToken = generateRefreshToken(user.id, user.role);

        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            accessToken,
            refreshToken
        });
    } catch (error) {
        logger.error(`Login Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.refreshToken = async (req, res) => {
    try {
        const { token } = req.body;
        if (!token) {
            return res.status(403).json({ message: 'Refresh token is required' });
        }

        jwt.verify(token, REFRESH_SECRET, (err, decoded) => {
            if (err) {
                return res.status(403).json({ message: 'Invalid refresh token' });
            }
            const newAccessToken = generateAccessToken(decoded.id, decoded.role);
            res.json({ accessToken: newAccessToken });
        });
    } catch (error) {
        logger.error(`Refresh Token Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getProfile = async (req, res) => {
    try {
        const [users] = await db.execute('SELECT id, name, email, role, status, last_login, created_at FROM Users WHERE id = ?', [req.userId]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({ user: users[0] });
    } catch (error) {
        logger.error(`Get Profile Error: ${error.message}`);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
