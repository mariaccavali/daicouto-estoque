(function () {
  var CHAVE = 'acessibilidade';

  function ler() {
    try {
      return JSON.parse(localStorage.getItem(CHAVE)) || {};
    } catch (e) {
      return {};
    }
  }

  function aplicar(config) {
    var html = document.documentElement;
    html.classList.toggle('fonte-grande', !!config.fonteGrande);
    html.classList.toggle('fonte-pequena', !!config.fontePequena);
    html.classList.toggle('alto-contraste', !!config.altoContraste);
  }

  function salvar(config) {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(config));
    } catch (e) { /* navegador bloqueou o armazenamento: segue sem salvar */ }
    aplicar(config);
  }

  window.Acessibilidade = { ler: ler, aplicar: aplicar, salvar: salvar };
  aplicar(ler());
})();
