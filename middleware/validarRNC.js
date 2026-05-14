const { dgiiMockDB } = require('../controllers/dgiiController');

const validarRNC = (req, res, next) => {
    // Si no es un registro de empresa, continuar
    if (req.path !== '/registro/empresa') {
        return next();
    }

    const { rnc } = req.body;
    
    if (!rnc || rnc.length !== 9) {
        return res.status(400).json({ error: 'El RNC debe tener 9 dígitos numéricos.' });
    }
    
    if (!/^\d+$/.test(rnc)) {
        return res.status(400).json({ error: 'El RNC solo debe contener números.' });
    }

    // Validación oficial contra el Mock de la DGII
    const datosOficiales = dgiiMockDB[rnc];
    if (!datosOficiales) {
        return res.status(400).json({ error: 'RNC no registrado en la DGII.' });
    }

    if (datosOficiales.estado !== 'ACTIVO') {
        return res.status(400).json({ error: 'El RNC no está activo en la DGII. Registro denegado.' });
    }
    
    next();
};

module.exports = validarRNC;
