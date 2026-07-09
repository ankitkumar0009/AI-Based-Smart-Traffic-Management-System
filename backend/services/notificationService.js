// Notification Service - Notification management and delivery
const db = require('../config/db');
const logger = require('../config/logger');

class NotificationService {
    /**
     * Create notification for user
     */
    async createNotification(userId, message, type) {
        try {
            const query = `
                INSERT INTO notifications (user_id, message, type, is_read)
                VALUES (?, ?, ?, FALSE)
            `;
            const [result] = await db.promise().query(query, [userId, message, type]);
            return result;
        } catch (error) {
            logger.error('Error creating notification:', error);
            throw error;
        }
    }

    /**
     * Broadcast notification to multiple users
     */
    async broadcastNotification(userIds, message, type) {
        try {
            for (const userId of userIds) {
                await this.createNotification(userId, message, type);
            }
            return { success: true, recipients: userIds.length };
        } catch (error) {
            logger.error('Error broadcasting notification:', error);
            throw error;
        }
    }

    /**
     * Get user notifications
     */
    async getUserNotifications(userId, limit = 50, unreadOnly = false) {
        try {
            let query = 'SELECT * FROM notifications WHERE user_id = ?';
            const params = [userId];

            if (unreadOnly) {
                query += ' AND is_read = FALSE';
            }

            query += ' ORDER BY created_at DESC LIMIT ?';
            params.push(limit);

            const [results] = await db.promise().query(query, params);
            return results;
        } catch (error) {
            logger.error('Error fetching user notifications:', error);
            throw error;
        }
    }

    /**
     * Mark notification as read
     */
    async markAsRead(notificationId) {
        try {
            const query = 'UPDATE notifications SET is_read = TRUE WHERE id = ?';
            const [result] = await db.promise().query(query, [notificationId]);
            return result;
        } catch (error) {
            logger.error('Error marking notification as read:', error);
            throw error;
        }
    }

    /**
     * Mark all notifications as read
     */
    async markAllAsRead(userId) {
        try {
            const query = 'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE';
            const [result] = await db.promise().query(query, [userId]);
            return result;
        } catch (error) {
            logger.error('Error marking all as read:', error);
            throw error;
        }
    }

    /**
     * Get notification preferences for user
     */
    async getPreferences(userId) {
        try {
            const query = 'SELECT * FROM notification_preferences WHERE user_id = ?';
            const [results] = await db.promise().query(query, [userId]);
            return results[0] || this.getDefaultPreferences();
        } catch (error) {
            logger.error('Error fetching preferences:', error);
            throw error;
        }
    }

    /**
     * Update notification preferences
     */
    async updatePreferences(userId, preferences) {
        try {
            const query = `
                INSERT INTO notification_preferences 
                (user_id, traffic_alerts, weather_alerts, emergency_alerts, pollution_alerts, 
                 email_notifications, push_notifications, sms_notifications)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                traffic_alerts = ?, weather_alerts = ?, emergency_alerts = ?, pollution_alerts = ?,
                email_notifications = ?, push_notifications = ?, sms_notifications = ?
            `;
            const values = [
                userId,
                preferences.traffic_alerts ?? true,
                preferences.weather_alerts ?? true,
                preferences.emergency_alerts ?? true,
                preferences.pollution_alerts ?? true,
                preferences.email_notifications ?? false,
                preferences.push_notifications ?? true,
                preferences.sms_notifications ?? false,
                // Duplicate values for UPDATE
                preferences.traffic_alerts ?? true,
                preferences.weather_alerts ?? true,
                preferences.emergency_alerts ?? true,
                preferences.pollution_alerts ?? true,
                preferences.email_notifications ?? false,
                preferences.push_notifications ?? true,
                preferences.sms_notifications ?? false
            ];
            const [result] = await db.promise().query(query, values);
            return result;
        } catch (error) {
            logger.error('Error updating preferences:', error);
            throw error;
        }
    }

    /**
     * Delete old notifications
     */
    async cleanupOldNotifications(daysOld = 30) {
        try {
            const query = 'DELETE FROM notifications WHERE created_at < DATE_SUB(NOW(), INTERVAL ? DAY)';
            const [result] = await db.promise().query(query, [daysOld]);
            return result;
        } catch (error) {
            logger.error('Error cleaning up notifications:', error);
            throw error;
        }
    }

    /**
     * Get default preferences
     */
    getDefaultPreferences() {
        return {
            traffic_alerts: true,
            weather_alerts: true,
            emergency_alerts: true,
            pollution_alerts: true,
            email_notifications: false,
            push_notifications: true,
            sms_notifications: false
        };
    }

    /**
     * Get unread count for user
     */
    async getUnreadCount(userId) {
        try {
            const query = 'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE';
            const [results] = await db.promise().query(query, [userId]);
            return results[0]?.count || 0;
        } catch (error) {
            logger.error('Error getting unread count:', error);
            throw error;
        }
    }
}

module.exports = new NotificationService();
