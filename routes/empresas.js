const express = require('express');
const router = express.Router();
const { verPerfil, buscarPorRNC, actualizarPerfil, eliminarEmpresa } = require('../controllers/empresaController');

router.get('/empresas/:id', verPerfil);
router.get('/empresas/rnc/:rnc', buscarPorRNC);
router.put('/empresas/:id', actualizarPerfil);
router.delete('/empresas/:id', eliminarEmpresa);

module.exports = router;
