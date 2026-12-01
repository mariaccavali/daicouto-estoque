
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => res.render('inicio'));
router.get('/produtos', (req, res) => res.render('produtos'));
router.get('/produtos/novo', (req, res) => res.render('produto-novo')); 
router.get('/produtos/:id', (req, res) => res.render('produto-detalhes'));
router.get('/movimentacoes/entrada', (req, res) => res.render('entrada'));
router.get('/movimentacoes/saida', (req, res) => res.render('saida'));
router.get('/estoque-baixo', (req, res) => res.render('estoque-baixo'));
router.get('/acessibilidade', (req, res) => res.render('acessibilidade'));

module.exports = router;
