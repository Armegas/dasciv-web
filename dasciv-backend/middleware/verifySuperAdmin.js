const verifySuperAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'superadmin') {
        next();
    } else {
        res.status(403).json({ success: false, message: 'Acceso denegado. Se requiere rol de Super Administrador.' });
    }
};

module.exports = verifySuperAdmin;