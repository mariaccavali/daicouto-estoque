
require('dotenv').config(); 

const path = require('path');
const express = require('express');
const conectarBanco = require('./config/db');
const autenticacao = require('./middlewares/autenticacao');

const app = express();


app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json({ limit: '2mb' }));

app.get('/saude', (req, res) => res.send('ok'));

app.use(autenticacao);

app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/produtos', require('./routes/produtoRoutes'));
app.use('/api/movimentacoes', require('./routes/movimentacaoRoutes'));

app.use('/', require('./routes/paginasRoutes'));

app.use((req, res) => res.status(404).send('Página não encontrada.'));

const PORTA = process.env.PORT || 3000;

conectarBanco()
  .then(() => {
    app.listen(PORTA, () => console.log(`Sistema rodando em http://localhost:${PORTA}`));
  })
  .catch((erro) => {
    console.error('Não foi possível conectar ao MongoDB:', erro.message);
    process.exit(1);
  });
