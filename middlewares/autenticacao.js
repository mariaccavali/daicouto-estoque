
module.exports = function autenticacao(req, res, next) {
  const usuario = process.env.USUARIO_ADMIN;
  const senha = process.env.SENHA_ADMIN;

  if (!usuario || !senha) return next();

  const cabecalho = req.headers.authorization || '';
  const [tipo, credenciais] = cabecalho.split(' ');

  if (tipo === 'Basic' && credenciais) {
    const [u, ...resto] = Buffer.from(credenciais, 'base64').toString().split(':');
    if (u === usuario && resto.join(':') === senha) return next();
  }

  res.set('WWW-Authenticate', 'Basic realm="Dai Couto - Estoque"');
  res.status(401).send('Acesso restrito. Informe usuário e senha.');
};
