const verifyAdmin = (req, res, next) => {
    // req.user es añadido por el middleware anterior (verifyToken)
    if (req.user && (req.user.role === 'admin' || req.user.role === 'superadmin')) {
        next(); // El usuario es admin, continuar
    } else {
        res.status(403).json({ success: false, message: 'Acceso denegado. Se requiere rol de administrador.' });
    }
};

module.exports = verifyAdmin;