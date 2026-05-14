// Middleware to ensure worker profile is completed
const ensureProfileCompleted = (req, res, next) => {
    // If not logged in, redirect to login
    if (!req.user) {
        return res.redirect('/login');
    }

    // Only apply to workers (trabajadores)
    const isWorker = req.user.nombre && !req.user.nombre_empresa;
    if (isWorker && !req.user.perfil_completado) {
        // Avoid infinite redirect if already on the completion page
        if (req.path === '/completar-perfil' || req.path.startsWith('/api/')) {
            return next();
        }
        return res.redirect('/completar-perfil');
    }

    next();
};

module.exports = { ensureProfileCompleted };
