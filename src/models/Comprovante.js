const mongoose = require('mongoose');

const comprovantesSchema = new mongoose.Schema({
  chatId: {
    type: String,
    required: true,
    index: true
  },
  phoneNumber: {
    type: String,
    required: true,
    index: true
  },
  userName: String,
  fileUrl: String,
  fileName: String,
  fileType: {
    type: String,
    enum: ['png', 'jpg', 'jpeg', 'pdf'],
    required: true
  },
  extractedData: {
    valor: Number,
    data: Date,
    descricao: String,
    tipo: String, // deposito, saque, transferencia, etc
    conta: String,
    banco: String,
    comprovante_id: String,
    rawText: String // OCR bruto
  },
  status: {
    type: String,
    enum: ['pendente', 'processando', 'concluído', 'erro'],
    default: 'pendente'
  },
  error: String,
  processedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { 
  timestamps: true 
});

const ComprovanteData = mongoose.model('ComprovanteData', comprovantesSchema);

module.exports = ComprovanteData;
