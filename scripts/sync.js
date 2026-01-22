#!/usr/bin/env node

/**
 * Script para sincronizar dados
 * Limpar erros antigos, consolidar dados, etc.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const ComprovanteData = require('../src/models/Comprovante');
const WebhookLog = require('../src/models/WebhookLog');

async function sincronizar() {
  try {
    console.log('🔄 Iniciando sincronização...\n');

    // Conectar ao banco
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/zapi-db');
    console.log('✅ Conectado ao MongoDB\n');

    // Limpar erros antigos (mais de 30 dias)
    const dataLimite = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const deletados = await ComprovanteData.deleteMany({
      status: 'erro',
      createdAt: { $lt: dataLimite }
    });
    console.log(`🗑️  Deletados ${deletados.deletedCount} registros de erro antigos`);

    // Contar comprovantes por status
    const stats = await ComprovanteData.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    console.log('\n📊 Estatísticas por status:');
    stats.forEach(s => {
      console.log(`   ${s._id}: ${s.count}`);
    });

    // Contar usuários únicos
    const usuarios = await ComprovanteData.distinct('phoneNumber');
    console.log(`\n👥 Total de usuários: ${usuarios.length}`);

    // Valor total processado
    const totalValor = await ComprovanteData.aggregate([
      { $match: { 'extractedData.valor': { $exists: true } } },
      { $group: { _id: null, total: { $sum: '$extractedData.valor' } } }
    ]);
    const valor = totalValor[0]?.total || 0;
    console.log(`\n💰 Valor total processado: R$ ${valor.toFixed(2)}`);

    // Limpar logs antigos
    const logsDeleted = await WebhookLog.deleteMany({
      createdAt: { $lt: dataLimite }
    });
    console.log(`\n🗑️  Deletados ${logsDeleted.deletedCount} logs antigos`);

    console.log('\n✅ Sincronização concluída!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro durante sincronização:', error.message);
    process.exit(1);
  }
}

sincronizar();
