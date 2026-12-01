
const selectProduto = document.getElementById('produto');
const campoQuantidade = document.getElementById('quantidade');
const campoData = document.getElementById('data');
const foto = document.getElementById('foto');
const textoEstoque = document.getElementById('texto-estoque');
const botaoSalvar = document.getElementById('botao-salvar');

campoData.value = hoje();

async function carregarProdutos(selecionado) {
  try {
    const produtos = await api('/api/produtos/opcoes');
    selectProduto.innerHTML = '<option value="">Selecione o produto</option>' + produtos.map(function (p) {
      return '<option value="' + p._id + '">' + escapar(p.nome) + '</option>';
    }).join('');
    if (selecionado) selectProduto.value = selecionado;
    await atualizarProdutoSelecionado();
  } catch (erro) {
    mostrarAviso(erro.message, 'erro');
  }
}

async function atualizarProdutoSelecionado() {
  if (!selectProduto.value) {
    foto.src = '/img/sem-imagem.svg';
    textoEstoque.textContent = '';
    return;
  }
  const produto = await api('/api/produtos/' + selectProduto.value);
  foto.src = imagemProduto(produto);
  textoEstoque.textContent = 'Estoque atual: ' + produto.quantidade + ' unidades';
}

selectProduto.addEventListener('change', function () {
  atualizarProdutoSelecionado().catch(function (erro) { mostrarAviso(erro.message, 'erro'); });
});

document.getElementById('form-movimentacao').addEventListener('submit', async function (evento) {
  evento.preventDefault();
  botaoSalvar.disabled = true;
  try {
    const resposta = await api('/api/movimentacoes/entrada', {
      method: 'POST',
      body: { produtoId: selectProduto.value, quantidade: campoQuantidade.value, data: campoData.value },
    });
    mostrarAviso(resposta.mensagem);
    campoQuantidade.value = '';
    await carregarProdutos(selectProduto.value);
  } catch (erro) {
    mostrarAviso(erro.message, 'erro');
  }
  botaoSalvar.disabled = false;
});


carregarProdutos(new URLSearchParams(window.location.search).get('produto'));
