const Empresa = require('../models/Empresa');

// Ver perfil de empresa
const verPerfil = async (req, res) => {
    try {
        const empresa = await Empresa.findByPk(req.params.id);
        if (!empresa) return res.status(404).json({ error: 'Empresa no encontrada' });
        res.json(empresa);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener perfil' });
    }
};

// Buscar empresa por RNC
const buscarPorRNC = async (req, res) => {
    try {
        const empresa = await Empresa.findOne({ where: { rnc: req.params.rnc } });
        if (!empresa) return res.status(404).json({ error: 'Empresa no encontrada' });
        res.json(empresa);
    } catch (error) {
        res.status(500).json({ error: 'Error al buscar' });
    }
};

// Actualizar datos
const actualizarPerfil = async (req, res) => {
    try {
        const empresa = await Empresa.findByPk(req.params.id);
        if (!empresa) return res.status(404).json({ error: 'Empresa no encontrada' });
        
        await empresa.update(req.body);
        res.json(empresa);
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar' });
    }
};

// Eliminar empresa
const eliminarEmpresa = async (req, res) => {
    try {
        const empresa = await Empresa.findByPk(req.params.id);
        if (!empresa) return res.status(404).json({ error: 'Empresa no encontrada' });
        
        await empresa.destroy();
        res.json({ mensaje: 'Empresa eliminada' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar' });
    }
};

module.exports = { verPerfil, buscarPorRNC, actualizarPerfil, eliminarEmpresa };
