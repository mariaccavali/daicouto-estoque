
const idProduto = window.location.pathname.split('/').pop(); 
const formulario = document.getElementById('form-produto');
const botaoSalvar = document.getElementById('botao-salvar');
let produto = null;
let imagemNova = null; 

function texto(id, valor) {
  document.getElementById(id).textContent = valor || '-';
}

function mostrarDados() {
  document.getElementById('foto').src = imagemProduto(produto);
  texto('v-nome', produto.nome);
  texto('v-marca', produto.marca);
  texto('v-categoria', produto.categoria);
  texto('v-codigo', produto.codigo);
  texto('v-tamanho', produto.tamanho);
  texto('v-preco', formatarMoeda(produto.preco));
  texto('v-quantidade', produto.quantidade + ' unidades');
  texto('v-descricao', produto.descricao);
}


function preencherFormulario() {
  ['nome', 'marca', 'categoria', 'tamanho', 'preco', 'quantidade', 'descricao'].forEach(function (campo) {
    document.getElementById(campo).value = produto[campo] ?? '';
  });
}

async function carregar() {
  try {
    produto = await api('/api/produtos/' + idProduto);
    mostrarDados();
    preencherFormulario();
  } catch (erro) {
    mostrarAviso(erro.message, 'erro');
    botaoSalvar.disabled = true;
    document.getElementById('botao-excluir').disabled = true;
  }
}


aoEscolherImagem(document.getElementById('imagem'), function (imagem) {
  imagemNova = imagem;
  document.getElementById('foto').src = imagem;
});

formulario.addEventListener('submit', async function (evento) {
  evento.preventDefault();
  const dados = Object.fromEntries(new FormData(formulario));
  if (imagemNova) dados.imagem = imagemNova;

  botaoSalvar.disabled = true;
  try {
    produto = await api('/api/produtos/' + idProduto, { method: 'PUT', body: dados });
    imagemNova = null;
    mostrarDados();
    mostrarAviso('Produto atualizado com sucesso!');
  } catch (erro) {
    mostrarAviso(erro.message, 'erro');
  }
  botaoSalvar.disabled = false;
});

document.getElementById('botao-excluir').addEventListener('click', async function () {
  if (!confirm('Excluir o produto "' + produto.nome + '"? Essa ação não pode ser desfeita.')) return;
  try {
    await api('/api/produtos/' + idProduto, { method: 'DELETE' });
    mostrarAviso('Produto excluído.');
    setTimeout(function () { window.location.href = '/produtos'; }, 900);
  } catch (erro) {
    mostrarAviso(erro.message, 'erro');
  }
});

carregar();
