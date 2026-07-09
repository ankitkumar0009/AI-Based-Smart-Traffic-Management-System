const helmet = require('helmet');

const securityMiddleware = (app) => {
    // Add Helmet to enhance API's security
    app.use(helmet());
    
    // Custom header configurations for extra protection
    app.use((req, res, next) => {
        res.setHeader('X-XSS-Protection', '1; mode=block');
        res.setHeader('X-Frame-Options', 'DENY');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        next();
    });
};

module.exports = securityMiddleware;
