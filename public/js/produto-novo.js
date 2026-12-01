
const formulario = document.getElementById('form-produto');
const botaoSalvar = document.getElementById('botao-salvar');
let imagemEscolhida = ''; 


aoEscolherImagem(document.getElementById('imagem'), function (imagem) {
  imagemEscolhida = imagem;
  const previa = document.getElementById('previa-imagem');
  previa.src = imagem;
  previa.hidden = false;
  document.getElementById('texto-imagem').hidden = true;
});

formulario.addEventListener('submit', async function (evento) {
  evento.preventDefault(); // não deixa a página recarregar

  const dados = Object.fromEntries(new FormData(formulario)); 
  dados.imagem = imagemEscolhida;

  botaoSalvar.disabled = true;
  try {
    await api('/api/produtos', { method: 'POST', body: dados });
    mostrarAviso('Produto cadastrado com sucesso!');
    setTimeout(function () { window.location.href = '/produtos'; }, 900);
  } catch (erro) {
    mostrarAviso(erro.message, 'erro');
    botaoSalvar.disabled = false;
  }
});
