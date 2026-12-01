
class ErroDeRegra extends Error {
  constructor(mensagem, status = 400) {
    super(mensagem);
    this.status = status;
  }
}

function tratarErro(res, erro) {
  if (erro instanceof ErroDeRegra) {
    return res.status(erro.status).json({ erro: erro.message });
  }
  if (erro.name === 'ValidationError') {
    
    const mensagem = Object.values(erro.errors).map((e) => e.message).join(' ');
    return res.status(400).json({ erro: mensagem });
  }
  if (erro.name === 'CastError') {
    return res.status(400).json({ erro: 'Identificador inválido.' });
  }
  console.error(erro);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}

module.exports = { ErroDeRegra, tratarErro };
