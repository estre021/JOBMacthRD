const Postulacion = require('../models/Postulacion');
const Oferta = require('../models/Oferta');
const Empresa = require('../models/Empresa');
const Trabajador = require('../models/Trabajador');

// Postularse a una oferta
const crearPostulacion = async (req, res) => {
    try {
        const { trabajador_id, oferta_id } = req.body;
        
        // Verificar si ya existe postulación
        const existe = await Postulacion.findOne({ where: { trabajador_id, oferta_id } });
        if (existe) {
            return res.status(400).json({ error: 'Ya te postulaste a esta oferta' });
        }
        
        const postulacion = await Postulacion.create({
            trabajador_id, oferta_id, estado: 'Pendiente'
        });
        
        res.status(201).json(postulacion);
    } catch (error) {
        res.status(500).json({ error: 'Error al postularse' });
    }
};

// Ver postulaciones de un trabajador
const misPostulaciones = async (req, res) => {
    try {
        const postulaciones = await Postulacion.findAll({
            where: { trabajador_id: req.params.trabajador_id },
            include: [
                { 
                    model: Oferta, 
                    include: [{ model: Empresa }] 
                }
            ]
        });
        
        res.json(postulaciones);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener postulaciones' });
    }
};

// Ver postulantes de una oferta
const postulantesPorOferta = async (req, res) => {
    try {
        const postulaciones = await Postulacion.findAll({
            where: { oferta_id: req.params.oferta_id },
            include: [
                { model: Trabajador },
                { model: Oferta }
            ]
        });
        
        res.json(postulaciones);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener postulantes' });
    }
};

// Cambiar estado de postulación
const cambiarEstado = async (req, res) => {
    try {
        const { estado } = req.body;
        const estadosValidos = ['Pendiente', 'Revisado', 'Aprobado', 'Rechazado'];
        
        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({ error: 'Estado inválido' });
        }
        
        const postulacion = await Postulacion.findByPk(req.params.id);
        if (!postulacion) return res.status(404).json({ error: 'Postulación no encontrada' });
        
        await postulacion.update({ estado });
        res.json({ mensaje: 'Estado actualizado', estado });
    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar estado' });
    }
};

// Cancelar postulación
const cancelarPostulacion = async (req, res) => {
    try {
        const postulacion = await Postulacion.findByPk(req.params.id);
        if (!postulacion) return res.status(404).json({ error: 'Postulación no encontrada' });
        
        await postulacion.destroy();
        res.json({ mensaje: 'Postulación cancelada' });
    } catch (error) {
        res.status(500).json({ error: 'Error al cancelar' });
    }
};

const cvApiService = require('../services/cvApiService');

// Generar Quiz IA antes de postularse
const preCheckAI = async (req, res) => {
    try {
        const { oferta_id, trabajador_id } = req.body;
        
        const oferta = await Oferta.findByPk(oferta_id);
        const trabajador = await Trabajador.findByPk(trabajador_id);
        
        if (!oferta || !trabajador) {
            return res.status(404).json({ error: 'Oferta o Trabajador no encontrado' });
        }

        // Generar el Quiz de 10 preguntas
        const perfilResumen = `Profesión: ${trabajador.profesion}, Habilidades: ${trabajador.habilidades}, Exp: ${trabajador.experiencia} años`;
        const quiz = await cvApiService.generateJobQuiz(oferta.titulo, oferta.requisitos, perfilResumen);
        
        if (!quiz) {
            return res.status(500).json({ error: 'La IA no pudo generar el quiz en este momento' });
        }

        res.json({ quiz });
    } catch (error) {
        console.error("Error en preCheckAI:", error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

// Evaluar respuestas del Quiz y decidir si se aprueba la postulación
const evaluarPostulacionAI = async (req, res) => {
    try {
        const { oferta_id, respuestas } = req.body;
        const oferta = await Oferta.findByPk(oferta_id);
        
        if (!oferta) return res.status(404).json({ error: 'Oferta no encontrada' });

        const evaluacion = await cvApiService.evaluateCandidateSubmission(oferta.titulo, oferta.requisitos, respuestas);
        
        if (!evaluacion) {
            return res.status(500).json({ error: 'La IA no pudo evaluar tu postulación' });
        }

        // Determinar si es aprobado según la IA
        // La API externa retorna un objeto de evaluación. Debemos buscar el resultado de aprobación.
        // Como Gemini retorna texto o JSON mezclado, trataremos de normalizarlo.
        
        let aprobado = false;
        let mensaje = "";
        let puntuacion = 0;

        // Lógica de decisión: si global_score > 70 (por ejemplo) o si hay un campo "aprobado"
        if (evaluacion.aprobado !== undefined) {
            aprobado = evaluacion.aprobado;
        } else if (evaluacion.global_score !== undefined) {
            aprobado = evaluacion.global_score >= 70;
            puntuacion = evaluacion.global_score;
        } else if (evaluacion.evaluation?.adaption_for_position?.score !== undefined) {
            aprobado = evaluacion.evaluation.adaption_for_position.score >= 60;
            puntuacion = evaluacion.evaluation.adaption_for_position.score;
        }

        mensaje = evaluacion.comentario || (aprobado ? "¡Felicidades! Eres apto para esta posición." : "Lo sentimos, no cumples con los requisitos críticos para este puesto.");

        res.json({ aprobado, puntuacion, mensaje, evaluacionRaw: evaluacion });

    } catch (error) {
        console.error("Error en evaluarPostulacionAI:", error);
        res.status(500).json({ error: 'Error al evaluar respuestas' });
    }
};

module.exports = { 
    crearPostulacion, 
    misPostulaciones, 
    postulantesPorOferta, 
    cambiarEstado, 
    cancelarPostulacion,
    preCheckAI,
    evaluarPostulacionAI
};
