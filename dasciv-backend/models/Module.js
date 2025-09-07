const mongoose = require('mongoose');

const ModuleSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    content: [{
        title: { type: String, required: true },
        type: { type: String, enum: ['video', 'image', 'document'], required: true },
        url: { type: String, required: true }
    }]
}, { timestamps: true });

module.exports = mongoose.model('Module', ModuleSchema);