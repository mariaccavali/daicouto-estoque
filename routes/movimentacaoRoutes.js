
const express = require('express');
const controller = require('../controllers/movimentacaoController');

const router = express.Router();

router.get('/', controller.listar);
router.post('/entrada', controller.registrarEntrada);
router.post('/saida', controller.registrarSaida);

module.exports = router;
