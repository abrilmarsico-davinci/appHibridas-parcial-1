// Verifica que el usuario autenticado sea administrador (AUTORIZACIÓN)
// Siempre se usa después de authMiddleware, que deja los datos del token en req.user
const roleMiddleware = (req, res, next) => {
    const role = req.user?.role;

    if (role !== 'admin') {
        return res.status(403).json({
            message: 'Acceso denegado: se requiere rol de administrador'
        });
    }

    next();
};

export default roleMiddleware;
