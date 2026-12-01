
const mongoose = require('mongoose');

const produtoSchema = new mongoose.Schema(
  {
    codigo: { type: String, unique: true }, // gerado automaticamente (ex.: PK3J9X2)
    nome: { type: String, required: [true, 'Informe o nome do produto.'], trim: true },
    marca: { type: String, trim: true, default: '' },
    categoria: { type: String, trim: true, default: '' },
    tamanho: { type: String, trim: true, default: '' }, // texto livre: "350 ml", "30g"...
    preco: {
      type: Number,
      required: [true, 'Informe o preço de venda.'],
      min: [0, 'O preço não pode ser negativo.'],
    },
    quantidade: {
      type: Number,
      required: [true, 'Informe a quantidade em estoque.'],
      min: [0, 'A quantidade não pode ser negativa.'],
      validate: { validator: Number.isInteger, message: 'A quantidade deve ser um número inteiro.' },
    },
    descricao: { type: String, trim: true, default: '' },
    imagem: { type: String, default: '' }, // foto já reduzida, guardada como texto (base64)
  },
  { timestamps: true } 
);

module.exports = mongoose.model('Produto', produtoSchema);
