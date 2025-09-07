const Module = require('../models/Module');

// @desc    Obtener todos los módulos
exports.getModules = async (req, res) => {
    try {
        const modules = await Module.find().sort({ createdAt: 'asc' });
        res.status(200).json({ success: true, data: modules });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error del servidor' });
    }
};

// @desc    Crear un módulo (Admin)
exports.createModule = async (req, res) => {
    try {
        const module = await Module.create({ title: req.body.title });
        res.status(201).json({ success: true, data: module });
    } catch (error) {
        res.status(400).json({ success: false, message: 'Error al crear el módulo' });
    }
};

// @desc    Eliminar un módulo (Admin)
exports.deleteModule = async (req, res) => {
    try {
        await Module.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(400).json({ success: false, message: 'Error al eliminar el módulo' });
    }
};