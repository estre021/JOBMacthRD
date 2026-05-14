const Trabajador = require('../models/Trabajador');
const Empresa = require('../models/Empresa');

// Registrar trabajador
const registrarTrabajador = async (req, res) => {
    try {
        const { nombre, email, cedula, telefono, profesion, experiencia, habilidades, ubicacion } = req.body;
        
        if (!nombre || !email || !cedula) {
            return res.status(400).json({ error: 'Nombre, email y cédula son obligatorios' });
        }
        
        const trabajador = await Trabajador.create({
            nombre, email, cedula, telefono, profesion, experiencia, habilidades, ubicacion
        });
        
        // Log in automatically after registration
        req.login(trabajador, (err) => {
            if (err) return res.status(500).json({ error: 'Error al iniciar sesión tras registro' });
            
            // Asegurar que la sesión se guarde antes de responder
            req.session.save((err) => {
                if (err) return res.status(500).json({ error: 'Error al guardar la sesión' });
                res.status(201).json({ 
                    id: trabajador.id, 
                    tipo: 'trabajador',
                    nombre: trabajador.nombre,
                    perfil_completado: false,
                    mensaje: 'Trabajador registrado exitosamente' 
                });
            });
        });

    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            res.status(400).json({ error: 'El email o cédula ya están registrados' });
        } else {
            console.error("Error en registro trabajador:", error);
            res.status(500).json({ error: 'Error al registrar trabajador: ' + error.message });
        }
    }
};

// Registrar empresa
const registrarEmpresa = async (req, res) => {
    try {
        const { nombre_empresa, rnc, email_empresa, telefono, direccion, sector, descripcion } = req.body;
        
        if (!nombre_empresa || !rnc || !email_empresa) {
            return res.status(400).json({ error: 'Nombre, RNC y email son obligatorios' });
        }
        
        if (rnc.length !== 9 && rnc.length !== 11) {
            return res.status(400).json({ error: 'El RNC debe tener 9 u 11 dígitos' });
        }
        
        const empresa = await Empresa.create({
            nombre_empresa, rnc, email_empresa, telefono, direccion, sector, descripcion
        });
        
        // Log in automatically after registration
        req.login(empresa, (err) => {
            if (err) return res.status(500).json({ error: 'Error al iniciar sesión tras registro' });
            
            req.session.save((err) => {
                if (err) return res.status(500).json({ error: 'Error al guardar la sesión' });
                res.status(201).json({ 
                    id: empresa.id, 
                    tipo: 'empresa',
                    nombre: empresa.nombre_empresa,
                    perfil_completado: true,
                    mensaje: 'Empresa registrada exitosamente' 
                });
            });
        });

    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            res.status(400).json({ error: 'El RNC o email ya están registrados' });
        } else {
            console.error("Error en registro empresa:", error);
            res.status(500).json({ error: 'Error al registrar empresa: ' + error.message });
        }
    }
};

// Login
const login = async (req, res) => {
    const { email, tipo } = req.body;
    
    try {
        let user = null;
        if (tipo === 'trabajador') {
            user = await Trabajador.findOne({ where: { email } });
        } else if (tipo === 'empresa') {
            user = await Empresa.findOne({ where: { email_empresa: email } });
        }

        if (user) {
            req.login(user, (err) => {
                if (err) return res.status(500).json({ error: 'Error al iniciar sesión' });
                
                req.session.save((err) => {
                    if (err) return res.status(500).json({ error: 'Error al guardar la sesión' });
                    const responseData = {
                        id: user.id,
                        tipo: tipo,
                        nombre: tipo === 'empresa' ? user.nombre_empresa : user.nombre,
                        perfil_completado: tipo === 'trabajador' ? user.perfil_completado : true,
                        mensaje: 'Login exitoso'
                    };
                    res.json(responseData);
                });
            });
        } else {
            res.status(404).json({ error: `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} no encontrado` });
        }
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ error: 'Error interno en el servidor' });
    }
};

module.exports = { registrarTrabajador, registrarEmpresa, login };
