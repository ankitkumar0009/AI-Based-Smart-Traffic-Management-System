// User Management Controller
const userManagementService = require('../services/userManagementService');
const logger = require('../config/logger');

exports.getAllUsers = async (req, res) => {
    try {
        const { page = 1, limit = 20, role } = req.query;
        
        const result = await userManagementService.getAllUsers(parseInt(page), parseInt(limit), role);
        res.json(result);
    } catch (error) {
        logger.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
};

exports.getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await userManagementService.getUserById(id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        logger.error('Error fetching user:', error);
        res.status(500).json({ error: 'Failed to fetch user' });
    }
};

exports.createUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const createdBy = req.user.id;

        const result = await userManagementService.createUser({ name, email, password, role }, createdBy);
        res.json({ success: true, message: 'User created', id: result.insertId });
    } catch (error) {
        logger.error('Error creating user:', error);
        res.status(500).json({ error: 'Failed to create user' });
    }
};

exports.updateUserProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, role, status } = req.body;

        await userManagementService.updateUserProfile(id, { name, role, status });
        res.json({ success: true, message: 'User profile updated' });
    } catch (error) {
        logger.error('Error updating user:', error);
        res.status(500).json({ error: 'Failed to update user' });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { id } = req.params;
        const { new_password } = req.body;

        await userManagementService.changePassword(id, new_password);
        res.json({ success: true, message: 'Password changed' });
    } catch (error) {
        logger.error('Error changing password:', error);
        res.status(500).json({ error: 'Failed to change password' });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const { id } = req.params;
        const tempPassword = Math.random().toString(36).slice(-12);

        const result = await userManagementService.resetPassword(id, tempPassword);
        res.json({ success: true, temp_password: result.temp_password });
    } catch (error) {
        logger.error('Error resetting password:', error);
        res.status(500).json({ error: 'Failed to reset password' });
    }
};

exports.setUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        await userManagementService.setUserStatus(id, status);
        res.json({ success: true, message: `User status set to ${status}` });
    } catch (error) {
        logger.error('Error setting user status:', error);
        res.status(500).json({ error: 'Failed to set user status' });
    }
};

exports.getUserPermissions = async (req, res) => {
    try {
        const { id } = req.params;
        const permissions = await userManagementService.getUserPermissions(id);
        res.json({ permissions, count: permissions.length });
    } catch (error) {
        logger.error('Error fetching permissions:', error);
        res.status(500).json({ error: 'Failed to fetch permissions' });
    }
};

exports.grantPermission = async (req, res) => {
    try {
        const { id } = req.params;
        const { permission_name } = req.body;
        const grantedBy = req.user.id;

        await userManagementService.grantPermission(id, permission_name, grantedBy);
        res.json({ success: true, message: 'Permission granted' });
    } catch (error) {
        logger.error('Error granting permission:', error);
        res.status(500).json({ error: 'Failed to grant permission' });
    }
};

exports.revokePermission = async (req, res) => {
    try {
        const { id, permission_name } = req.params;

        await userManagementService.revokePermission(id, permission_name);
        res.json({ success: true, message: 'Permission revoked' });
    } catch (error) {
        logger.error('Error revoking permission:', error);
        res.status(500).json({ error: 'Failed to revoke permission' });
    }
};

exports.getAvailablePermissions = async (req, res) => {
    try {
        const permissions = userManagementService.getAvailablePermissions();
        res.json({ permissions, count: permissions.length });
    } catch (error) {
        logger.error('Error fetching available permissions:', error);
        res.status(500).json({ error: 'Failed to fetch permissions' });
    }
};

exports.getUserActivity = async (req, res) => {
    try {
        const { id } = req.params;
        const { limit = 100 } = req.query;

        const activity = await userManagementService.getUserActivity(id, parseInt(limit));
        res.json({ activity, count: activity.length });
    } catch (error) {
        logger.error('Error fetching user activity:', error);
        res.status(500).json({ error: 'Failed to fetch user activity' });
    }
};
