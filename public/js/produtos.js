const corpoTabela = document.getElementById('corpo-tabela');
const campoBusca = document.getElementById('busca');
let paginaAtual = 1;
let temporizadorBusca;

async function carregar() {
  try {
    const busca = encodeURIComponent(campoBusca.value.trim());
    const dados = await api('/api/produtos?pagina=' + paginaAtual + '&busca=' + busca);

    if (dados.produtos.length === 0 && paginaAtual > 1) {
      paginaAtual--;
      return carregar();
    }
    desenharLinhas(dados);
    desenharPaginacao(
      document.getElementById('texto-rodape'),
      document.getElementById('paginacao'),
      dados,
      function (pagina) { paginaAtual = pagina; carregar(); }
    );
  } catch (erro) {
    mostrarAviso(erro.message, 'erro');
  }
}

function desenharLinhas(dados) {
  if (dados.produtos.length === 0) {
    corpoTabela.innerHTML = '<tr><td colspan="6" class="vazio">Nenhum produto encontrado.</td></tr>';
    return;
  }
  corpoTabela.innerHTML = dados.produtos.map(function (p) {
    const classeQtd = p.quantidade <= dados.estoqueMinimo ? 'qtd-baixa' : '';
    return `
      <tr>
        <td><a class="celula-produto" href="/produtos/${p._id}">
          <img src="${imagemProduto(p)}" alt=""><span>${escapar(p.nome)}</span></a></td>
        <td>${escapar(p.marca)}</td>
        <td>${escapar(p.categoria)}</td>
        <td>${escapar(p.tamanho)}</td>
        <td class="${classeQtd}">${p.quantidade}</td>
        <td><div class="acoes">
          <a class="botao-icone" href="/produtos/${p._id}" title="Editar" aria-label="Editar ${escapar(p.nome)}">${icone('edit')}</a>
          <button type="button" class="botao-icone escuro" data-excluir="${p._id}" data-nome="${escapar(p.nome)}"
                  title="Excluir" aria-label="Excluir ${escapar(p.nome)}">${icone('trash')}</button>
        </div></td>
      </tr>`;
  }).join('');
}

corpoTabela.addEventListener('click', async function (evento) {
  const botao = evento.target.closest('[data-excluir]');
  if (!botao) return;
  if (!confirm('Excluir o produto "' + botao.dataset.nome + '"? Essa ação não pode ser desfeita.')) return;
  try {
    await api('/api/produtos/' + botao.dataset.excluir, { method: 'DELETE' });
    mostrarAviso('Produto excluído.');
    carregar();
  } catch (erro) {
    mostrarAviso(erro.message, 'erro');
  }
});


campoBusca.addEventListener('input', function () {
  clearTimeout(temporizadorBusca);
  temporizadorBusca = setTimeout(function () { paginaAtual = 1; carregar(); }, 300);
});

carregar();
