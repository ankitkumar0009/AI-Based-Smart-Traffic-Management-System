const rateLimit = require('express-rate-limit');

// General rate limiter for all API routes
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    message: 'Too many requests from this IP, please try again after 15 minutes'
});

// Stricter rate limiter for login to prevent brute force
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes window instead of 1 hour
    max: 50, // Allow 50 requests to prevent global lockout of Nginx proxy IP
    message: { message: 'Too many login attempts from this IP, please try again later' }
});

module.exports = {
    apiLimiter,
    loginLimiter
};
