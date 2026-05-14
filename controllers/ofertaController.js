const Oferta = require('../models/Oferta');
const Empresa = require('../models/Empresa');

// Crear oferta
const crearOferta = async (req, res) => {
    try {
        const { empresa_id, titulo, descripcion, requisitos, salario, modalidad } = req.body;
        
        if (!empresa_id || !titulo || !descripcion) {
            return res.status(400).json({ error: 'Empresa, título y descripción son obligatorios' });
        }
        
        const oferta = await Oferta.create({
            empresa_id, titulo, descripcion, requisitos, salario, modalidad
        });
        
        res.status(201).json(oferta);
    } catch (error) {
        res.status(500).json({ error: 'Error al crear oferta' });
    }
};

// Listar todas las ofertas (con filtros)
const listarOfertas = async (req, res) => {
    try {
        const { modalidad, sector, buscar } = req.query;
        let where = {};
        let includeWhere = {};
        
        if (modalidad) where.modalidad = modalidad;
        if (sector) includeWhere.sector = sector;
        
        const ofertas = await Oferta.findAll({
            where,
            include: [{
                model: Empresa,
                where: Object.keys(includeWhere).length ? includeWhere : {}
            }]
        });
        
        res.json(ofertas);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener ofertas' });
    }
};

// Obtener una oferta por ID
const obtenerOferta = async (req, res) => {
    try {
        const oferta = await Oferta.findByPk(req.params.id, {
            include: [{ model: Empresa }]
        });
        
        if (!oferta) return res.status(404).json({ error: 'Oferta no encontrada' });
        
        res.json(oferta);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener oferta' });
    }
};

// Actualizar oferta
const actualizarOferta = async (req, res) => {
    try {
        const oferta = await Oferta.findByPk(req.params.id);
        if (!oferta) return res.status(404).json({ error: 'Oferta no encontrada' });
        
        await oferta.update(req.body);
        res.json(oferta);
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar' });
    }
};

// Eliminar oferta
const eliminarOferta = async (req, res) => {
    try {
        const oferta = await Oferta.findByPk(req.params.id);
        if (!oferta) return res.status(404).json({ error: 'Oferta no encontrada' });
        
        await oferta.destroy();
        res.json({ mensaje: 'Oferta eliminada correctamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar' });
    }
};

// Ofertas por empresa
const ofertasPorEmpresa = async (req, res) => {
    try {
        const ofertas = await Oferta.findAll({
            where: { empresa_id: req.params.empresa_id },
            include: [{ model: Empresa }]
        });
        res.json(ofertas);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener ofertas' });
    }
};

module.exports = { crearOferta, listarOfertas, obtenerOferta, actualizarOferta, eliminarOferta, ofertasPorEmpresa };
