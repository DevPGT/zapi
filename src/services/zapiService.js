const axios = require('axios');

/**
 * Serviço para integração com Zapi
 * Documentação: https://docs.zapi.ai/
 */

const ZAPI_API_BASE = 'https://api.z-api.io/instances';
const ZAPI_API_KEY = process.env.ZAPI_API_KEY;
const ZAPI_INSTANCE_ID = process.env.ZAPI_INSTANCE_ID;

// Configurar axios com base URL e headers padrão
const zapiClient = axios.create({
  baseURL: ZAPI_API_BASE,
  headers: {
    'Client-Token': ZAPI_API_KEY,
    'Content-Type': 'application/json'
  }
});

/**
 * Enviar mensagem de texto via WhatsApp
 * @param {string} chatId - ID do chat (número com @ ou ID do grupo)
 * @param {string} message - Texto da mensagem
 */
exports.sendMessage = async (chatId, message) => {
  try {
    console.log(`📤 Enviando mensagem para ${chatId}`);
    
    const response = await zapiClient.post(
      `/${ZAPI_INSTANCE_ID}/send-text`,
      {
        phone: chatId.replace('@c.us', ''),
        message: message
      }
    );

    console.log(`✅ Mensagem enviada com sucesso`);
    return response.data;
  } catch (error) {
    console.error('Erro ao enviar mensagem:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Enviar arquivo/mídia via WhatsApp
 * @param {string} chatId - ID do chat
 * @param {string} mediaUrl - URL do arquivo
 * @param {string} caption - Legenda do arquivo
 */
exports.sendFile = async (chatId, mediaUrl, caption = '') => {
  try {
    console.log(`📤 Enviando arquivo para ${chatId}`);
    
    const response = await zapiClient.post(
      `/${ZAPI_INSTANCE_ID}/send-file`,
      {
        phone: chatId.replace('@c.us', ''),
        document: mediaUrl,
        caption: caption
      }
    );

    console.log(`✅ Arquivo enviado com sucesso`);
    return response.data;
  } catch (error) {
    console.error('Erro ao enviar arquivo:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Obter informações da instância
 */
exports.getInstanceInfo = async () => {
  try {
    const response = await zapiClient.get(`/${ZAPI_INSTANCE_ID}`);
    return response.data;
  } catch (error) {
    console.error('Erro ao obter informações da instância:', error.message);
    throw error;
  }
};

/**
 * Marcar mensagem como lida
 */
exports.markAsRead = async (messageId) => {
  try {
    const response = await zapiClient.put(
      `/${ZAPI_INSTANCE_ID}/read-message/${messageId}`
    );
    return response.data;
  } catch (error) {
    console.error('Erro ao marcar como lida:', error.message);
    throw error;
  }
};

module.exports = exports;
