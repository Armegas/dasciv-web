const Setting = require('../models/Setting');

// @desc    Obtener todas las configuraciones
exports.getSettings = async (req, res) => {
    try {
        const settings = await Setting.find();
        res.status(200).json({ success: true, data: settings });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error del servidor' });
    }
};

// @desc    Crear o actualizar una configuración (SuperAdmin)
exports.setSetting = async (req, res) => {
    try {
        const { key } = req.params;
        const { value } = req.body;

        const setting = await Setting.findOneAndUpdate(
            { key },
            { value },
            { new: true, upsert: true, runValidators: true }
        );

        res.status(200).json({ success: true, data: setting });
    } catch (error) {
        res.status(400).json({ success: false, message: 'Error al guardar la configuración' });
    }
};