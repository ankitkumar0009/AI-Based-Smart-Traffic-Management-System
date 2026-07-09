// Notification Routes
const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { verifyToken } = require('../middleware/authMiddleware');

// POST create notification
router.post('/', verifyToken, notificationController.createNotification);

// GET user notifications
router.get('/', verifyToken, notificationController.getUserNotifications);

// GET unread count
router.get('/unread/count', verifyToken, notificationController.getUnreadCount);

// PUT mark notification as read
router.put('/:id/read', verifyToken, notificationController.markAsRead);

// PUT mark all as read
router.put('/read/all', verifyToken, notificationController.markAllAsRead);

// GET notification preferences
router.get('/preferences', verifyToken, notificationController.getPreferences);

// PUT update preferences
router.put('/preferences', verifyToken, notificationController.updatePreferences);

// POST broadcast notification
router.post('/broadcast', verifyToken, notificationController.broadcastNotification);

// DELETE notification
router.delete('/:id', verifyToken, notificationController.deleteNotification);

module.exports = router;
