
const Produto = require('../models/Produto');
const Movimentacao = require('../models/Movimentacao');
const { ErroDeRegra, tratarErro } = require('../utils/tratarErro');

function lerDados(corpo) {
  if (!corpo.produtoId) throw new ErroDeRegra('Selecione um produto.');

  const quantidade = Number(corpo.quantidade);
  if (!Number.isInteger(quantidade) || quantidade <= 0) {
    throw new ErroDeRegra('Informe uma quantidade inteira maior que zero.');
  }

  
  const data = corpo.data ? new Date(corpo.data + 'T12:00:00') : new Date();
  if (isNaN(data.getTime())) throw new ErroDeRegra('Data inválida.');

  return { produtoId: corpo.produtoId, quantidade, data };
}


exports.registrarEntrada = async (req, res) => {
  try {
    const { produtoId, quantidade, data } = lerDados(req.body);

    
    const produto = await Produto.findByIdAndUpdate(produtoId, { $inc: { quantidade } }, { new: true });
    if (!produto) throw new ErroDeRegra('Produto não encontrado.', 404);

    await Movimentacao.create({ produto: produto._id, produtoNome: produto.nome, tipo: 'entrada', quantidade, data });

    res.status(201).json({
      mensagem: `Entrada registrada! Estoque atual: ${produto.quantidade} unidades.`,
      quantidadeAtual: produto.quantidade,
    });
  } catch (erro) {
    tratarErro(res, erro);
  }
};


exports.registrarSaida = async (req, res) => {
  try {
    const { produtoId, quantidade, data } = lerDados(req.body);
    const motivo = (req.body.motivo || '').trim() || 'Venda';

    const produto = await Produto.findOneAndUpdate(
      { _id: produtoId, quantidade: { $gte: quantidade } },
      { $inc: { quantidade: -quantidade } },
      { new: true }
    );

    if (!produto) {
      const existe = await Produto.findById(produtoId, 'quantidade');
      if (!existe) throw new ErroDeRegra('Produto não encontrado.', 404);
      throw new ErroDeRegra(`Estoque insuficiente. Disponível: ${existe.quantidade} unidades.`);
    }

    await Movimentacao.create({ produto: produto._id, produtoNome: produto.nome, tipo: 'saida', quantidade, data, motivo });

    res.status(201).json({
      mensagem: `Saída registrada! Estoque atual: ${produto.quantidade} unidades.`,
      quantidadeAtual: produto.quantidade,
    });
  } catch (erro) {
    tratarErro(res, erro);
  }
};

exports.listar = async (req, res) => {
  try {
    const movimentacoes = await Movimentacao.find().sort({ data: -1, createdAt: -1 }).limit(50);
    res.json(movimentacoes);
  } catch (erro) {
    tratarErro(res, erro);
  }
};
