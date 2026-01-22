const axios = require('axios');
const ComprovanteData = require('../models/Comprovante');
const WebhookLog = require('../models/WebhookLog');
const ocrService = require('../services/ocrService');
const zapiService = require('../services/zapiService');
const fs = require('fs');
const path = require('path');

exports.receiveWebhook = async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || messages.length === 0) {
      return res.status(400).json({ error: 'Nenhuma mensagem recebida' });
    }

    const message = messages[0];
    const { chatId, phone, senderName, text, media, mediaType, timestamp } = message;

    console.log(`📨 Webhook recebido de ${phone}: ${senderName}`);

    // Registrar no log
    const webhookLog = new WebhookLog({
      chatId,
      phoneNumber: phone,
      messageType: mediaType || 'text',
      messageContent: { text, media, mediaType },
      status: 'recebido'
    });

    await webhookLog.save();

    // Se tem arquivo de mídia, processar comprovante
    if (media && mediaType && ['image', 'document'].includes(mediaType)) {
      await processarComprovante(chatId, phone, senderName, media, mediaType, webhookLog._id);
    } else if (text) {
      console.log(`💬 Mensagem de texto: ${text}`);
    }

    res.json({ 
      success: true, 
      message: 'Webhook recebido com sucesso',
      webhookLogId: webhookLog._id 
    });

  } catch (error) {
    console.error('Erro ao processar webhook:', error);
    res.status(500).json({ 
      error: 'Erro ao processar webhook',
      details: error.message 
    });
  }
};

const processarComprovante = async (chatId, phoneNumber, userName, mediaUrl, mediaType, webhookLogId) => {
  try {
    // Criar registro de comprovante
    const comprovante = new ComprovanteData({
      chatId,
      phoneNumber,
      userName,
      fileUrl: mediaUrl,
      fileType: mediaType === 'image' ? 'png' : 'pdf',
      status: 'processando'
    });

    await comprovante.save();

    // Baixar arquivo
    console.log(`⬇️ Baixando arquivo: ${mediaUrl}`);
    const fileBuffer = await downloadFile(mediaUrl);

    // Extrair dados do comprovante
    console.log(`🔍 Extraindo dados do comprovante...`);
    const extractedData = await ocrService.extractFromFile(fileBuffer, mediaType);

    // Atualizar registro
    comprovante.extractedData = extractedData;
    comprovante.status = 'concluído';
    comprovante.processedAt = new Date();
    await comprovante.save();

    console.log(`✅ Comprovante processado: ${JSON.stringify(extractedData)}`);

    // Enviar resposta ao usuário via WhatsApp
    await zapiService.sendMessage(chatId, generateResponseMessage(extractedData));

    // Atualizar log
    await WebhookLog.findByIdAndUpdate(webhookLogId, {
      status: 'concluído',
      processResult: extractedData
    });

  } catch (error) {
    console.error('Erro ao processar comprovante:', error);

    // Atualizar registro com erro
    await ComprovanteData.findOne({ phoneNumber }).sort({ createdAt: -1 }).updateOne({
      status: 'erro',
      error: error.message
    });

    // Atualizar log
    await WebhookLog.findByIdAndUpdate(webhookLogId, {
      status: 'erro',
      error: error.message
    });

    // Notificar usuário sobre o erro
    await zapiService.sendMessage(chatId, 
      `❌ Erro ao processar comprovante: ${error.message}`
    );
  }
};

exports.uploadComprovante = async (req, res) => {
  try {
    const { phoneNumber, userName } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'Nenhum arquivo foi enviado' });
    }

    if (!phoneNumber) {
      return res.status(400).json({ error: 'Número de telefone é obrigatório' });
    }

    const ext = file.originalname.split('.').pop().toLowerCase();
    const fileBuffer = fs.readFileSync(file.path);

    // Criar registro
    const comprovante = new ComprovanteData({
      chatId: phoneNumber,
      phoneNumber,
      userName: userName || 'Usuário Anônimo',
      fileName: file.originalname,
      fileType: ext,
      status: 'processando'
    });

    await comprovante.save();

    // Extrair dados
    const mediaType = ext === 'pdf' ? 'document' : 'image';
    const extractedData = await ocrService.extractFromFile(fileBuffer, mediaType);

    // Atualizar
    comprovante.extractedData = extractedData;
    comprovante.status = 'concluído';
    comprovante.processedAt = new Date();
    await comprovante.save();

    // Limpar arquivo temporário
    fs.unlinkSync(file.path);

    res.json({
      success: true,
      message: 'Comprovante processado com sucesso',
      data: comprovante
    });

  } catch (error) {
    console.error('Erro no upload:', error);
    res.status(500).json({ 
      error: 'Erro ao processar arquivo',
      details: error.message 
    });
  }
};

exports.getWebhookLogs = async (req, res) => {
  try {
    const logs = await WebhookLog.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, logs });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const downloadFile = async (url) => {
  try {
    const response = await axios.get(url, { responseType: 'arraybuffer' });
    return Buffer.from(response.data, 'binary');
  } catch (error) {
    throw new Error(`Erro ao baixar arquivo: ${error.message}`);
  }
};

const generateResponseMessage = (extractedData) => {
  const { valor, data, descricao, tipo, banco, conta } = extractedData;

  let message = `📋 *Comprovante Processado com Sucesso!*\n\n`;
  message += `💰 *Valor:* R$ ${valor?.toFixed(2) || 'N/A'}\n`;
  message += `📅 *Data:* ${data ? new Date(data).toLocaleDateString('pt-BR') : 'N/A'}\n`;
  message += `📝 *Descrição:* ${descricao || 'N/A'}\n`;
  message += `🏦 *Tipo:* ${tipo || 'N/A'}\n`;
  message += `🏢 *Banco:* ${banco || 'N/A'}\n`;
  message += `💳 *Conta:* ${conta || 'N/A'}\n\n`;
  message += `Os dados foram armazenados com sucesso na plataforma!`;

  return message;
};

module.exports = exports;
