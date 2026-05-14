// Middleware de autenticación simple (para proteger rutas)
const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization;
    
    // Por ahora, solo verificamos que exista un token
    // En producción, validarías un JWT
    if (!token) {
        return res.status(401).json({ error: 'No autorizado. Inicie sesión primero.' });
    }
    
    next();
};

module.exports = authMiddleware;
