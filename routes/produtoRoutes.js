
const express = require('express');
const controller = require('../controllers/produtoController');

const router = express.Router();


router.get('/', controller.listar);
router.get('/estoque-baixo', controller.listarEstoqueBaixo);
router.get('/opcoes', controller.listarOpcoes);
router.get('/:id', controller.obter);
router.post('/', controller.criar);
router.put('/:id', controller.atualizar);
router.delete('/:id', controller.excluir);

module.exports = router;
