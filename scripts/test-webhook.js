#!/usr/bin/env node

/**
 * Script para testar webhook localmente
 * Simula um webhook do Zapi
 */

const axios = require('axios');

const WEBHOOK_URL = 'http://localhost:3000/api/webhook/zapi';

// Payload de exemplo
const payload = {
  messages: [
    {
      chatId: '5585987654321@c.us',
      phone: '5585987654321',
      senderName: 'João Silva',
      text: 'Enviando comprovante de depósito',
      media: 'https://example.com/comprovante.png',
      mediaType: 'image',
      timestamp: Math.floor(Date.now() / 1000)
    }
  ]
};

async function testarWebhook() {
  try {
    console.log('🧪 Testando webhook Zapi...\n');
    console.log('URL:', WEBHOOK_URL);
    console.log('Payload:', JSON.stringify(payload, null, 2));
    
    const response = await axios.post(WEBHOOK_URL, payload);
    
    console.log('\n✅ Sucesso!\n');
    console.log('Resposta:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('\n❌ Erro ao testar webhook');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Dados:', error.response.data);
    } else {
      console.error('Mensagem:', error.message);
    }
    process.exit(1);
  }
}

testarWebhook();
