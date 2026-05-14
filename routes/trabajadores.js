const express = require('express');
const router = express.Router();
const { verPerfil, actualizarPerfil, eliminarCuenta, completarPerfil } = require('../controllers/trabajadorController');
const upload = require('../middleware/upload');

const { submitQuizAndEvaluate } = require('../services/cvApiService');

router.get('/trabajadores/:id', verPerfil);
const cpUpload = upload.fields([
    { name: 'foto_perfil', maxCount: 1 },
    { name: 'certificados_imgs', maxCount: 10 }
]);

router.put('/trabajadores/:id', (req, res, next) => {
    cpUpload(req, res, function (err) {
        if (err) {
            console.error('Multer error:', err);
            return res.status(400).json({ error: 'Multer error: ' + err.message });
        }
        next();
    });
}, actualizarPerfil);
router.delete('/trabajadores/:id', eliminarCuenta);
router.post('/completar-perfil', upload.single('curriculum_pdf'), completarPerfil);

// Submit quiz and evaluate
router.post('/trabajadores/:id/quiz', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await submitQuizAndEvaluate(id, req.body);
        
        if (result.success) {
            res.json({ message: "Quiz procesado correctamente", score: result.evaluation.global_score });
        } else {
            res.status(400).json({ error: result.error });
        }
    } catch (error) {
        console.error("Route error:", error);
        res.status(500).json({ error: "Error interno procesando el quiz" });
    }
});

// Obtener perfil IA y recomendaciones
router.get('/trabajadores/:id/ai-profile', async (req, res) => {
    try {
        const Trabajador = require('../models/Trabajador');
        const Oferta = require('../models/Oferta');
        const Empresa = require('../models/Empresa');
        const { Op } = require('sequelize');

        const trabajador = await Trabajador.findByPk(req.params.id);
        if (!trabajador) return res.status(404).json({ error: "Trabajador no encontrado" });

        // Buscar ofertas que medianamente coincidan con la profesion o habilidades
        let ofertasRecomendadas = [];
        if (trabajador.habilidades || trabajador.profesion) {
            const searchTerms = [
                ...(trabajador.profesion ? trabajador.profesion.split(' ') : []),
                ...(trabajador.habilidades ? trabajador.habilidades.split(',') : [])
            ].map(t => t.trim()).filter(t => t.length > 2);

            const conditions = searchTerms.map(term => ({
                [Op.or]: [
                    { titulo: { [Op.like]: `%${term}%` } },
                    { requisitos: { [Op.like]: `%${term}%` } },
                    { descripcion: { [Op.like]: `%${term}%` } }
                ]
            }));

            ofertasRecomendadas = await Oferta.findAll({
                where: conditions.length > 0 ? { [Op.or]: conditions } : {},
                limit: 3,
                include: [{ model: Empresa, attributes: ['nombre_empresa'] }],
                order: [['fecha_publicacion', 'DESC']]
            });
        }

        res.json({
            cv_score: trabajador.cv_score,
            cv_evaluation: trabajador.cv_evaluation,
            ofertasRecomendadas
        });
    } catch (error) {
        console.error("Error obteniendo perfil IA:", error);
        res.status(500).json({ error: "Error interno" });
    }
});

module.exports = router;
