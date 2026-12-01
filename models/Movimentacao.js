
const mongoose = require('mongoose');

const movimentacaoSchema = new mongoose.Schema(
  {
    produto: { type: mongoose.Schema.Types.ObjectId, ref: 'Produto', required: true },
    produtoNome: { type: String, required: true },
    tipo: { type: String, enum: ['entrada', 'saida'], required: true },
    quantidade: { type: Number, required: true, min: 1 },
    data: { type: Date, required: true },
    motivo: { type: String, trim: true, default: '' }, 
  },
  { timestamps: true }
);

module.exports = mongoose.model('Movimentacao', movimentacaoSchema);
