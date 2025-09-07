const Message = require('../models/Message');

// @desc    Crear un nuevo mensaje (solo para Admin)
// @route   POST /api/messages
exports.createMessage = async (req, res) => {
    try {
        const { recipientId, content, link } = req.body;
        const senderId = req.user.id; // Del token

        const message = await Message.create({
            recipient: recipientId,
            sender: senderId,
            content,
            link
        });

        res.status(201).json({ success: true, data: message });
    } catch (error) {
        res.status(400).json({ success: false, message: 'Error al crear el mensaje', error: error.message });
    }
};

// @desc    Obtener mensajes para el usuario autenticado
// @route   GET /api/messages/my-messages
exports.getMessagesForUser = async (req, res) => {
    try {
        const messages = await Message.find({ recipient: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: messages });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error en el servidor' });
    }
};