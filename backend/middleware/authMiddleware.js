const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const verifyToken = (req, res, next) => {
    let token = req.headers['authorization'];

    if (!token) {
        return res.status(403).json({ message: 'No token provided' });
    }

    if (token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }

    jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_key_smart_traffic', (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: 'Unauthorized! Token is invalid or expired.' });
        }
        req.userId = decoded.id;
        req.userRole = decoded.role;
        next();
    });
};

const isAdmin = (req, res, next) => {
    if (req.userRole === 'Admin') {
        next();
        return;
    }
    res.status(403).json({ message: 'Require Admin Role!' });
};

const isPoliceOrAdmin = (req, res, next) => {
    if (req.userRole === 'Police' || req.userRole === 'Admin') {
        next();
        return;
    }
    res.status(403).json({ message: 'Require Police or Admin Role!' });
};

const isOperator = (req, res, next) => {
    if (req.userRole === 'Operator' || req.userRole === 'Admin') {
        next();
        return;
    }
    res.status(403).json({ message: 'Require Operator or Admin Role!' });
};

module.exports = {
    verifyToken,
    isAdmin,
    isPoliceOrAdmin,
    isOperator
};
