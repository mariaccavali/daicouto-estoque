
const selectProduto = document.getElementById('produto');
const campoDisponivel = document.getElementById('disponivel');
const campoQuantidade = document.getElementById('quantidade');
const campoData = document.getElementById('data');
const selectMotivo = document.getElementById('motivo');
const botaoSalvar = document.getElementById('botao-salvar');
let disponivel = 0;

campoData.value = hoje();

async function carregarProdutos(selecionado) {
  try {
    const produtos = await api('/api/produtos/opcoes');
    selectProduto.innerHTML = '<option value="">Selecione o produto</option>' + produtos.map(function (p) {
      return '<option value="' + p._id + '">' + escapar(p.nome) + '</option>';
    }).join('');
    if (selecionado) selectProduto.value = selecionado;
    await atualizarDisponivel();
  } catch (erro) {
    mostrarAviso(erro.message, 'erro');
  }
}

async function atualizarDisponivel() {
  if (!selectProduto.value) {
    disponivel = 0;
    campoDisponivel.value = '';
    return;
  }
  const produto = await api('/api/produtos/' + selectProduto.value);
  disponivel = produto.quantidade;
  campoDisponivel.value = disponivel + ' unidades';
}

selectProduto.addEventListener('change', function () {
  atualizarDisponivel().catch(function (erro) { mostrarAviso(erro.message, 'erro'); });
});

document.getElementById('form-movimentacao').addEventListener('submit', async function (evento) {
  evento.preventDefault();

  if (Number(campoQuantidade.value) > disponivel) {
    mostrarAviso('A quantidade de saída é maior que o estoque disponível.', 'erro');
    return;
  }

  botaoSalvar.disabled = true;
  try {
    const resposta = await api('/api/movimentacoes/saida', {
      method: 'POST',
      body: {
        produtoId: selectProduto.value,
        quantidade: campoQuantidade.value,
        data: campoData.value,
        motivo: selectMotivo.value,
      },
    });
    mostrarAviso(resposta.mensagem);
    campoQuantidade.value = '';
    await atualizarDisponivel();
  } catch (erro) {
    mostrarAviso(erro.message, 'erro');
  }
  botaoSalvar.disabled = false;
});

carregarProdutos(new URLSearchParams(window.location.search).get('produto'));
