
const mongoose = require('mongoose');

async function conectarBanco() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Defina MONGODB_URI no arquivo .env (veja o .env.example).');
  }
  await mongoose.connect(uri);
  console.log('MongoDB conectado.');
}

module.exports = conectarBanco;
