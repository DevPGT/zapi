const mongoose = require('mongoose');

const webhookLogSchema = new mongoose.Schema({
  chatId: String,
  phoneNumber: String,
  messageType: String,
  messageContent: mongoose.Schema.Types.Mixed,
  mediaUrl: String,
  status: {
    type: String,
    enum: ['recebido', 'processando', 'concluído', 'erro'],
    default: 'recebido'
  },
  processResult: mongoose.Schema.Types.Mixed,
  error: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { 
  timestamps: true 
});

const WebhookLog = mongoose.model('WebhookLog', webhookLogSchema);

module.exports = WebhookLog;
