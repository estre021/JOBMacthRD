const express = require('express');
const router = express.Router();
const { 
    crearPostulacion, 
    misPostulaciones, 
    postulantesPorOferta, 
    cambiarEstado, 
    cancelarPostulacion,
    preCheckAI,
    evaluarPostulacionAI
} = require('../controllers/postulacionController');

router.post('/postulaciones', crearPostulacion);
router.post('/postulaciones/pre-check', preCheckAI);
router.post('/postulaciones/evaluate-quiz', evaluarPostulacionAI);
router.get('/postulaciones/trabajador/:trabajador_id', misPostulaciones);
router.get('/postulaciones/oferta/:oferta_id', postulantesPorOferta);
router.put('/postulaciones/:id/estado', cambiarEstado);
router.delete('/postulaciones/:id', cancelarPostulacion);

module.exports = router;
