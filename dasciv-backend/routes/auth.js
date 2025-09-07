const express = require('express');
const router = express.Router();
const { register, login, getProfile, getAllUsers } = require('../controllers/authController');
const verifyToken = require('../middleware/verifyToken');
const verifyAdmin = require('../middleware/verifyAdmin');

// Ruta para registrar un nuevo usuario
router.post('/register', register);

// Ruta para iniciar sesión
router.post('/login', login);

// Ruta protegida de ejemplo: obtener perfil del usuario
// Solo se puede acceder con un token válido
router.get('/profile', verifyToken, getProfile);

// Ruta protegida para administradores: obtener todos los usuarios
// Se necesita un token válido Y que el rol sea 'admin'
router.get('/users', verifyToken, verifyAdmin, getAllUsers);

module.exports = router;
