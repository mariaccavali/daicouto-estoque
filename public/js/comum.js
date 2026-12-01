
const ICONES = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  'box-plus': '<path d="M21 12V8l-9-5-9 5v8l9 5"/><path d="M3 8l9 5 9-5M12 13v8M18 15v6M15 18h6"/>',
  swap: '<path d="M17 3l4 4-4 4M3 7h18M7 21l-4-4 4-4M21 17H3"/>',
  alert: '<path d="M12 3L2 20h20z"/><path d="M12 10v5M12 18h.01"/>',
  access: '<circle cx="12" cy="4" r="1.6"/><path d="M5 8h14M12 8v6l-3 7M12 14l3 7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5l4 4L8 20l-5 1 1-5z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="4"/>',
  entrada: '<path d="M15 4h4v16h-4"/><path d="M3 12h12M11 8l4 4-4 4"/>',
  saida: '<path d="M9 4H5v16h4"/><path d="M9 12h12M17 8l4 4-4 4"/>',
};

function icone(nome) {
  return '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">' + (ICONES[nome] || '') + '</svg>';
}

document.querySelectorAll('i[data-icone]').forEach(function (el) {
  el.outerHTML = icone(el.dataset.icone);
});

async function api(url, opcoes = {}) {
  const resposta = await fetch(url, {
    ...opcoes,
    headers: { 'Content-Type': 'application/json' },
    body: opcoes.body ? JSON.stringify(opcoes.body) : undefined,
  });
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || 'Algo deu errado. Tente novamente.');
  return dados;
}

function escapar(texto) {
  return String(texto ?? '').replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function formatarMoeda(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function hoje() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

let temporizadorAviso;
function mostrarAviso(texto, tipo) {
  const aviso = document.getElementById('aviso');
  aviso.textContent = texto;
  aviso.className = 'aviso visivel' + (tipo === 'erro' ? ' erro' : '');
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(function () { aviso.classList.remove('visivel'); }, 3500);
}

function imagemProduto(produto) {
  return (produto && produto.imagem) || '/img/sem-imagem.svg';
}

function lerImagem(arquivo, maximo = 400) {
  return new Promise(function (resolve, reject) {
    const leitor = new FileReader();
    leitor.onerror = function () { reject(new Error('Não foi possível ler a imagem.')); };
    leitor.onload = function () {
      const img = new Image();
      img.onerror = function () { reject(new Error('Esse arquivo não é uma imagem válida.')); };
      img.onload = function () {
        const escala = Math.min(1, maximo / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff'; // fundo branco para PNGs transparentes
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  });
}

function aoEscolherImagem(input, callback) {
  input.addEventListener('change', async function () {
    const arquivo = input.files[0];
    if (!arquivo) return;
    try {
      callback(await lerImagem(arquivo));
    } catch (erro) {
      mostrarAviso(erro.message, 'erro');
    }
  });
}

function desenharPaginacao(elTexto, elBotoes, dados, aoMudarPagina) {
  const inicio = dados.total === 0 ? 0 : (dados.pagina - 1) * dados.limite + 1;
  const fim = Math.min(dados.pagina * dados.limite, dados.total);
  elTexto.textContent = 'Mostrando ' + inicio + ' a ' + fim + ' de ' + dados.total + ' produtos';

  elBotoes.innerHTML = '';
  function botao(rotulo, pagina, desativado, atual) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = rotulo;
    b.disabled = desativado;
    if (atual) { b.className = 'atual'; b.setAttribute('aria-current', 'page'); }
    b.addEventListener('click', function () { aoMudarPagina(pagina); });
    elBotoes.appendChild(b);
  }
  botao('‹', dados.pagina - 1, dados.pagina <= 1, false);
  for (let p = 1; p <= dados.totalPaginas; p++) botao(String(p), p, false, p === dados.pagina);
  botao('›', dados.pagina + 1, dados.pagina >= dados.totalPaginas, false);
}
