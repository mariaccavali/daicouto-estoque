

const caixaFonteGrande = document.getElementById('fonte-grande');
const caixaFontePequena = document.getElementById('fonte-pequena');
const caixaContraste = document.getElementById('alto-contraste');

function lerTela() {
  return {
    fonteGrande: caixaFonteGrande.checked,
    fontePequena: caixaFontePequena.checked,
    altoContraste: caixaContraste.checked,
  };
}

function mostrarNaTela(config) {
  caixaFonteGrande.checked = !!config.fonteGrande;
  caixaFontePequena.checked = !!config.fontePequena;
  caixaContraste.checked = !!config.altoContraste;
}

mostrarNaTela(Acessibilidade.ler());


caixaFonteGrande.addEventListener('change', function () {
  if (caixaFonteGrande.checked) caixaFontePequena.checked = false;
  Acessibilidade.aplicar(lerTela());
});
caixaFontePequena.addEventListener('change', function () {
  if (caixaFontePequena.checked) caixaFonteGrande.checked = false;
  Acessibilidade.aplicar(lerTela());
});
caixaContraste.addEventListener('change', function () {
  Acessibilidade.aplicar(lerTela());
});

document.getElementById('form-acessibilidade').addEventListener('submit', function (evento) {
  evento.preventDefault();
  Acessibilidade.salvar(lerTela());
  mostrarAviso('Configurações de acessibilidade salvas!');
});

document.getElementById('botao-cancelar').addEventListener('click', function () {
  Acessibilidade.aplicar(Acessibilidade.ler()); // desfaz a pré-visualização
  window.location.href = '/';
});
