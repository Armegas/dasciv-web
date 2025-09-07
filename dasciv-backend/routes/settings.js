const express = require('express');
const router = express.Router();
const { getSettings, setSetting } = require('../controllers/settingsController');
const verifyToken = require('../middleware/verifyToken');
const verifySuperAdmin = require('../middleware/verifySuperAdmin');

// Ruta para obtener todas las configuraciones
router.get('/', verifyToken, getSettings);

// Ruta para que un superadmin establezca una configuración
router.post('/:key', verifyToken, verifySuperAdmin, setSetting);

module.exports = router;