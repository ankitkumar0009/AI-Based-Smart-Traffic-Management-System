// User Management Service - User administration and permissions
const db = require('../config/db');
const logger = require('../config/logger');
const bcrypt = require('bcrypt');

class UserManagementService {
    /**
     * Get all users with pagination
     */
    async getAllUsers(page = 1, limit = 20, role = null) {
        try {
            const offset = (page - 1) * limit;
            let query = 'SELECT id, name, email, role, status, last_login, created_at FROM Users WHERE 1=1';
            const params = [];

            if (role) {
                query += ' AND role = ?';
                params.push(role);
            }

            query += ' LIMIT ? OFFSET ?';
            params.push(limit, offset);

            const [results] = await db.promise().query(query, params);
            
            // Get total count
            let countQuery = 'SELECT COUNT(*) as count FROM Users WHERE 1=1';
            const countParams = [];
            if (role) {
                countQuery += ' AND role = ?';
                countParams.push(role);
            }
            const [countResults] = await db.promise().query(countQuery, countParams);

            return {
                users: results,
                total: countResults[0].count,
                pages: Math.ceil(countResults[0].count / limit),
                current_page: page
            };
        } catch (error) {
            logger.error('Error fetching users:', error);
            throw error;
        }
    }

    /**
     * Get user by ID
     */
    async getUserById(userId) {
        try {
            const query = 'SELECT id, name, email, role, status, last_login, created_at FROM Users WHERE id = ?';
            const [results] = await db.promise().query(query, [userId]);
            return results[0] || null;
        } catch (error) {
            logger.error('Error fetching user:', error);
            throw error;
        }
    }

    /**
     * Update user profile
     */
    async updateUserProfile(userId, userData) {
        try {
            let query = 'UPDATE Users SET ';
            const params = [];
            const updates = [];

            if (userData.name) {
                updates.push('name = ?');
                params.push(userData.name);
            }
            if (userData.role) {
                updates.push('role = ?');
                params.push(userData.role);
            }
            if (userData.status) {
                updates.push('status = ?');
                params.push(userData.status);
            }

            if (updates.length === 0) return { success: false };

            query += updates.join(', ') + ' WHERE id = ?';
            params.push(userId);

            const [result] = await db.promise().query(query, params);
            return result;
        } catch (error) {
            logger.error('Error updating user:', error);
            throw error;
        }
    }

    /**
     * Change user password
     */
    async changePassword(userId, newPassword) {
        try {
            const hashedPassword = await bcrypt.hash(newPassword, 10);
            const query = 'UPDATE Users SET password = ? WHERE id = ?';
            const [result] = await db.promise().query(query, [hashedPassword, userId]);
            return result;
        } catch (error) {
            logger.error('Error changing password:', error);
            throw error;
        }
    }

    /**
     * Reset user password (admin)
     */
    async resetPassword(userId, tempPassword) {
        try {
            const hashedPassword = await bcrypt.hash(tempPassword, 10);
            const query = 'UPDATE Users SET password = ? WHERE id = ?';
            await db.promise().query(query, [hashedPassword, userId]);
            return { success: true, temp_password: tempPassword };
        } catch (error) {
            logger.error('Error resetting password:', error);
            throw error;
        }
    }

    /**
     * Lock/Unlock user account
     */
    async setUserStatus(userId, status) {
        try {
            const query = 'UPDATE Users SET status = ? WHERE id = ?';
            const [result] = await db.promise().query(query, [status, userId]);
            return result;
        } catch (error) {
            logger.error('Error setting user status:', error);
            throw error;
        }
    }

    /**
     * Get user permissions
     */
    async getUserPermissions(userId) {
        try {
            const query = 'SELECT permission_name FROM user_permissions WHERE user_id = ? AND granted = TRUE';
            const [results] = await db.promise().query(query, [userId]);
            return results.map(r => r.permission_name);
        } catch (error) {
            logger.error('Error fetching user permissions:', error);
            throw error;
        }
    }

    /**
     * Grant permission to user
     */
    async grantPermission(userId, permissionName, grantedBy) {
        try {
            const query = `
                INSERT INTO user_permissions (user_id, permission_name, granted, granted_by)
                VALUES (?, ?, TRUE, ?)
                ON DUPLICATE KEY UPDATE granted = TRUE, granted_by = ?
            `;
            const [result] = await db.promise().query(query, [userId, permissionName, grantedBy, grantedBy]);
            return result;
        } catch (error) {
            logger.error('Error granting permission:', error);
            throw error;
        }
    }

    /**
     * Revoke permission from user
     */
    async revokePermission(userId, permissionName) {
        try {
            const query = 'UPDATE user_permissions SET granted = FALSE WHERE user_id = ? AND permission_name = ?';
            const [result] = await db.promise().query(query, [userId, permissionName]);
            return result;
        } catch (error) {
            logger.error('Error revoking permission:', error);
            throw error;
        }
    }

    /**
     * Get available permissions
     */
    getAvailablePermissions() {
        return [
            'VIEW_TRAFFIC',
            'MANAGE_TRAFFIC',
            'MANAGE_SIGNALS',
            'VIEW_ANALYTICS',
            'MANAGE_USERS',
            'MANAGE_INCIDENTS',
            'MANAGE_EMERGENCY',
            'VIEW_REPORTS',
            'EXPORT_DATA',
            'SYSTEM_CONFIG',
            'AUDIT_LOGS',
            'MANAGE_PERMISSIONS'
        ];
    }

    /**
     * Get user activity logs
     */
    async getUserActivity(userId, limit = 100) {
        try {
            const query = `
                SELECT * FROM user_activity 
                WHERE user_id = ? 
                ORDER BY created_at DESC 
                LIMIT ?
            `;
            const [results] = await db.promise().query(query, [userId, limit]);
            return results;
        } catch (error) {
            logger.error('Error fetching user activity:', error);
            throw error;
        }
    }

    /**
     * Create new user (admin only)
     */
    async createUser(userData, createdBy) {
        try {
            const hashedPassword = await bcrypt.hash(userData.password || 'TempPassword123!', 10);
            const query = `
                INSERT INTO Users (name, email, password, role, status)
                VALUES (?, ?, ?, ?, 'Active')
            `;
            const [result] = await db.promise().query(query, [
                userData.name,
                userData.email,
                hashedPassword,
                userData.role || 'User'
            ]);

            // Log audit
            await this.logAuditAction(createdBy, 'Created User', 'Users', result.insertId);

            return result;
        } catch (error) {
            logger.error('Error creating user:', error);
            throw error;
        }
    }

    /**
     * Log audit action
     */
    async logAuditAction(userId, action, targetTable, targetId) {
        try {
            const query = 'INSERT INTO audit_logs (user_id, action, target_table, target_id) VALUES (?, ?, ?, ?)';
            await db.promise().query(query, [userId, action, targetTable, targetId]);
        } catch (error) {
            logger.warn('Error logging audit:', error);
        }
    }
}

module.exports = new UserManagementService();
