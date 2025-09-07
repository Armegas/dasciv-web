const mongoose = require('mongoose');

const CheckpointSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    module: { type: mongoose.Schema.Types.ObjectId, ref: 'Module', required: true },
    grade: { type: Number, min: 0, max: 100, required: true }
}, { timestamps: true });

// Un usuario solo puede tener una nota por módulo
CheckpointSchema.index({ user: 1, module: 1 }, { unique: true });

module.exports = mongoose.model('Checkpoint', CheckpointSchema);