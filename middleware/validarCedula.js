const validarCedula = (req, res, next) => {
    const { cedula } = req.body;
    
    if (cedula) {
        const regex = /^\d{3}-\d{7}-\d$/;
        if (!regex.test(cedula)) {
            return res.status(400).json({ error: 'Cédula inválida. Use el formato 000-0000000-0' });
        }
    }
    
    next();
};

module.exports = validarCedula;
