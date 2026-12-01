
const Produto = require('../models/Produto');
const { ESTOQUE_MINIMO, PRODUTOS_POR_PAGINA } = require('../config/config');
const { ErroDeRegra, tratarErro } = require('../utils/tratarErro');

const CAMPOS_PERMITIDOS = ['nome', 'marca', 'categoria', 'tamanho', 'preco', 'quantidade', 'descricao', 'imagem'];

function pegarCampos(corpo) {
  const dados = {};
  CAMPOS_PERMITIDOS.forEach((campo) => {
    if (corpo[campo] !== undefined) dados[campo] = corpo[campo];
  });
  return dados;
}

function gerarCodigo() {
  return 'P' + Date.now().toString(36).toUpperCase().slice(-6);
}

function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function responderPaginado(req, res, filtro, ordem) {
  const pagina = Math.max(parseInt(req.query.pagina, 10) || 1, 1);
  const busca = (req.query.busca || '').trim();
  if (busca) filtro.nome = new RegExp(escaparRegex(busca), 'i'); 

  const total = await Produto.countDocuments(filtro);
  const produtos = await Produto.find(filtro)
    .sort(ordem)
    .skip((pagina - 1) * PRODUTOS_POR_PAGINA)
    .limit(PRODUTOS_POR_PAGINA);

  res.json({
    produtos,
    total,
    pagina,
    limite: PRODUTOS_POR_PAGINA,
    totalPaginas: Math.max(Math.ceil(total / PRODUTOS_POR_PAGINA), 1),
    estoqueMinimo: ESTOQUE_MINIMO,
  });
}

// GET /api/produtos?busca=&pagina=
exports.listar = async (req, res) => {
  try {
    await responderPaginado(req, res, {}, { nome: 1 });
  } catch (erro) {
    tratarErro(res, erro);
  }
};

// GET /api/produtos/estoque-baixo?busca=&pagina=
exports.listarEstoqueBaixo = async (req, res) => {
  try {
    await responderPaginado(req, res, { quantidade: { $lte: ESTOQUE_MINIMO } }, { quantidade: 1, nome: 1 });
  } catch (erro) {
    tratarErro(res, erro);
  }
};

// GET /api/produtos/opcoes  
exports.listarOpcoes = async (req, res) => {
  try {
    const produtos = await Produto.find({}, 'nome quantidade').sort({ nome: 1 });
    res.json(produtos);
  } catch (erro) {
    tratarErro(res, erro);
  }
};

// GET /api/produtos/:id
exports.obter = async (req, res) => {
  try {
    const produto = await Produto.findById(req.params.id);
    if (!produto) throw new ErroDeRegra('Produto não encontrado.', 404);
    res.json(produto);
  } catch (erro) {
    tratarErro(res, erro);
  }
};

// POST /api/produtos
exports.criar = async (req, res) => {
  try {
    const produto = await Produto.create({ ...pegarCampos(req.body), codigo: gerarCodigo() });
    res.status(201).json(produto);
  } catch (erro) {
    tratarErro(res, erro);
  }
};

// PUT /api/produtos/:id
exports.atualizar = async (req, res) => {
  try {
    const produto = await Produto.findByIdAndUpdate(req.params.id, pegarCampos(req.body), {
      new: true, // devolve o produto já atualizado
      runValidators: true, // aplica as regras do model também na edição
    });
    if (!produto) throw new ErroDeRegra('Produto não encontrado.', 404);
    res.json(produto);
  } catch (erro) {
    tratarErro(res, erro);
  }
};

// DELETE /api/produtos/:id
exports.excluir = async (req, res) => {
  try {
    const produto = await Produto.findByIdAndDelete(req.params.id);
    if (!produto) throw new ErroDeRegra('Produto não encontrado.', 404);
    res.json({ mensagem: 'Produto excluído.' });
  } catch (erro) {
    tratarErro(res, erro);
  }
};
