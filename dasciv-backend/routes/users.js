const express = require('express');
const router = express.Router();
const { updateUserRole } = require('../controllers/userController');
const verifyToken = require('../middleware/verifyToken');
const verifySuperAdmin = require('../middleware/verifySuperAdmin');

// Ruta para que un superadmin cambie el rol de un usuario
router.put('/:id/role', verifyToken, verifySuperAdmin, updateUserRole);

module.exports = router;