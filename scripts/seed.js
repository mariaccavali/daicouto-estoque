// Popula o banco com dados de demonstração.
//
// Uso:
//   npm run seed           -> cria as coleções e insere os dados (só se estiverem vazias)
//   npm run seed -- --reset -> APAGA produtos e movimentações e insere os dados novamente
//
// Lê os arquivos database/produtos.json e database/movimentacoes.json
// (formato MongoDB Extended JSON, o mesmo aceito pelo mongoimport).

require('dotenv').config();

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Produto = require('../models/Produto');
const Movimentacao = require('../models/Movimentacao');

const { EJSON } = mongoose.mongo.BSON;

function lerJson(arquivo) {
  const caminho = path.join(__dirname, '..', 'database', arquivo);
  return EJSON.parse(fs.readFileSync(caminho, 'utf8'));
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('Defina MONGODB_URI no arquivo .env (veja o .env.example).');

  const reset = process.argv.includes('--reset');

  await mongoose.connect(uri);
  console.log('MongoDB conectado.');

  // Cria as coleções e os índices (ex.: código único do produto) caso ainda não existam.
  await Produto.createCollection();
  await Movimentacao.createCollection();
  await Produto.syncIndexes();

  const jaTemDados = (await Produto.estimatedDocumentCount()) + (await Movimentacao.estimatedDocumentCount());
  if (jaTemDados > 0 && !reset) {
    console.log('O banco já possui dados. Nada foi alterado. Use "npm run seed -- --reset" para recomeçar do zero.');
    return;
  }

  if (reset) {
    await Movimentacao.deleteMany({});
    await Produto.deleteMany({});
    console.log('Dados antigos apagados.');
  }

  const produtos = await Produto.insertMany(lerJson('produtos.json'));
  const movimentacoes = await Movimentacao.insertMany(lerJson('movimentacoes.json'));
  console.log(`Inseridos: ${produtos.length} produtos e ${movimentacoes.length} movimentações.`);
}

main()
  .catch((erro) => {
    console.error('Erro ao popular o banco:', erro.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
