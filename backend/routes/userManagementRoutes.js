// User Management Routes
const express = require('express');
const router = express.Router();
const userManagementController = require('../controllers/userManagementController');
const { verifyToken } = require('../middleware/authMiddleware');

// GET all users (admin only)
router.get('/', verifyToken, userManagementController.getAllUsers);

// POST create new user (admin only)
router.post('/', verifyToken, userManagementController.createUser);

// GET available permissions
router.get('/permissions/available', verifyToken, userManagementController.getAvailablePermissions);

// GET specific user
router.get('/:id', verifyToken, userManagementController.getUserById);

// PUT update user profile
router.put('/:id/profile', verifyToken, userManagementController.updateUserProfile);

// PUT change password
router.put('/:id/password', verifyToken, userManagementController.changePassword);

// POST reset password (admin)
router.post('/:id/reset-password', verifyToken, userManagementController.resetPassword);

// PUT set user status (admin)
router.put('/:id/status', verifyToken, userManagementController.setUserStatus);

// GET user permissions
router.get('/:id/permissions', verifyToken, userManagementController.getUserPermissions);

// POST grant permission (admin)
router.post('/:id/permissions', verifyToken, userManagementController.grantPermission);

// DELETE revoke permission (admin)
router.delete('/:id/permissions/:permission_name', verifyToken, userManagementController.revokePermission);

// GET user activity
router.get('/:id/activity', verifyToken, userManagementController.getUserActivity);

module.exports = router;
