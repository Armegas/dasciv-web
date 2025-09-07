const express = require('express');
const router = express.Router();
const { createMessage, getMessagesForUser } = require('../controllers/messageController');
const verifyToken = require('../middleware/verifyToken');
const verifyAdmin = require('../middleware/verifyAdmin');

// Ruta para que un admin cree un mensaje
router.post('/', verifyToken, verifyAdmin, createMessage);

// Ruta para que un usuario obtenga sus mensajes
router.get('/my-messages', verifyToken, getMessagesForUser);

module.exports = router;