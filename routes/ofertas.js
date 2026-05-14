const express = require('express');
const router = express.Router();
const { crearOferta, listarOfertas, obtenerOferta, actualizarOferta, eliminarOferta, ofertasPorEmpresa } = require('../controllers/ofertaController');

router.post('/ofertas', crearOferta);
router.get('/ofertas', listarOfertas);
router.get('/ofertas/empresa/:empresa_id', ofertasPorEmpresa);
router.get('/ofertas/:id', obtenerOferta);
router.put('/ofertas/:id', actualizarOferta);
router.delete('/ofertas/:id', eliminarOferta);

module.exports = router;
