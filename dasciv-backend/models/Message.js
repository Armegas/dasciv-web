const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    link: { 
        type: String, 
        trim: true 
    }, // Para enlaces de Meet/Zoom
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Message', MessageSchema);