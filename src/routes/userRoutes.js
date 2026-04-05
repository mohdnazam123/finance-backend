const express = require('express');
const router = express.Router();
const { getAllUsers, updateUserRole, toggleUserStatus } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { roleCheck } = require('../middleware/roleCheck');


router.get('/', protect, roleCheck('admin'), getAllUsers);
router.patch('/:id/role', protect, roleCheck('admin'), updateUserRole);
router.patch('/:id/status', protect, roleCheck('admin'), toggleUserStatus);

module.exports = router;