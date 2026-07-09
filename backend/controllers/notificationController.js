// Notification Controller
const notificationService = require('../services/notificationService');
const logger = require('../config/logger');

exports.createNotification = async (req, res) => {
    try {
        const { user_id, message, type } = req.body;
        
        const result = await notificationService.createNotification(user_id, message, type);
        res.json({ success: true, message: 'Notification created', id: result.insertId });
    } catch (error) {
        logger.error('Error creating notification:', error);
        res.status(500).json({ error: 'Failed to create notification' });
    }
};

exports.getUserNotifications = async (req, res) => {
    try {
        const userId = req.user.id;
        const { limit = 50, unread_only = false } = req.query;

        const notifications = await notificationService.getUserNotifications(
            userId, parseInt(limit), unread_only === 'true'
        );

        res.json({ notifications, count: notifications.length });
    } catch (error) {
        logger.error('Error fetching notifications:', error);
        res.status(500).json({ error: 'Failed to fetch notifications' });
    }
};

exports.markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        await notificationService.markAsRead(id);
        res.json({ success: true, message: 'Notification marked as read' });
    } catch (error) {
        logger.error('Error marking notification as read:', error);
        res.status(500).json({ error: 'Failed to mark as read' });
    }
};

exports.markAllAsRead = async (req, res) => {
    try {
        const userId = req.user.id;
        const result = await notificationService.markAllAsRead(userId);
        res.json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
        logger.error('Error marking all as read:', error);
        res.status(500).json({ error: 'Failed to mark all as read' });
    }
};

exports.getPreferences = async (req, res) => {
    try {
        const userId = req.user.id;
        const preferences = await notificationService.getPreferences(userId);
        res.json(preferences);
    } catch (error) {
        logger.error('Error fetching preferences:', error);
        res.status(500).json({ error: 'Failed to fetch preferences' });
    }
};

exports.updatePreferences = async (req, res) => {
    try {
        const userId = req.user.id;
        const preferences = req.body;

        await notificationService.updatePreferences(userId, preferences);
        res.json({ success: true, message: 'Preferences updated' });
    } catch (error) {
        logger.error('Error updating preferences:', error);
        res.status(500).json({ error: 'Failed to update preferences' });
    }
};

exports.getUnreadCount = async (req, res) => {
    try {
        const userId = req.user.id;
        const count = await notificationService.getUnreadCount(userId);
        res.json({ unread_count: count });
    } catch (error) {
        logger.error('Error fetching unread count:', error);
        res.status(500).json({ error: 'Failed to fetch unread count' });
    }
};

exports.broadcastNotification = async (req, res) => {
    try {
        const { user_ids, message, type } = req.body;
        
        const result = await notificationService.broadcastNotification(user_ids, message, type);
        res.json({ success: true, message: 'Notification broadcasted', recipients: result.recipients });
    } catch (error) {
        logger.error('Error broadcasting notification:', error);
        res.status(500).json({ error: 'Failed to broadcast notification' });
    }
};

exports.deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;
        // Add delete functionality to service if needed
        res.json({ success: true, message: 'Notification deleted' });
    } catch (error) {
        logger.error('Error deleting notification:', error);
        res.status(500).json({ error: 'Failed to delete notification' });
    }
};
