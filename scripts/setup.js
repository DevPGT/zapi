#!/usr/bin/env node

/**
 * Script de inicialização e setup
 * Executa: npm run setup
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const envExamplePath = path.join(__dirname, '.env.example');
const envPath = path.join(__dirname, '.env');

console.log('\n🚀 ZAPI Comprovantes - Setup Inicial\n');

// Se .env já existe, perguntar se deseja sobrescrever
if (fs.existsSync(envPath)) {
  rl.question('Arquivo .env já existe. Deseja reconfigurá-lo? (s/n): ', (answer) => {
    if (answer.toLowerCase() === 's') {
      configurar();
    } else {
      console.log('✅ Setup cancelado. Usando configurações existentes.');
      rl.close();
    }
  });
} else {
  configurar();
}

function configurar() {
  const questions = [
    { key: 'PORT', prompt: 'Porta do servidor (padrão: 3000): ', default: '3000' },
    { key: 'NODE_ENV', prompt: 'Ambiente (development/production): ', default: 'development' },
    { key: 'MONGODB_URI', prompt: 'URI do MongoDB: ', default: 'mongodb://localhost:27017/zapi-db' },
    { key: 'ZAPI_API_KEY', prompt: 'Zapi API Key: ', default: '' },
    { key: 'ZAPI_INSTANCE_ID', prompt: 'Zapi Instance ID: ', default: '' },
    { key: 'ZAPI_WEBHOOK_TOKEN', prompt: 'Zapi Webhook Token: ', default: '' },
    { key: 'CLAUDE_API_KEY', prompt: 'Claude API Key (opcional): ', default: '' }
  ];

  const env = {};
  let currentIndex = 0;

  function askQuestion() {
    if (currentIndex >= questions.length) {
      salvarEnv(env);
      return;
    }

    const q = questions[currentIndex];
    const prompt = q.default ? `${q.prompt}[${q.default}]: ` : `${q.prompt}: `;

    rl.question(prompt, (answer) => {
      env[q.key] = answer || q.default;
      currentIndex++;
      askQuestion();
    });
  }

  askQuestion();
}

function salvarEnv(env) {
  let content = '# Configurações do Servidor\n';
  
  for (const [key, value] of Object.entries(env)) {
    content += `${key}=${value}\n`;
  }

  fs.writeFileSync(envPath, content);
  
  console.log('\n✅ Arquivo .env criado com sucesso!');
  console.log('📝 Próximos passos:');
  console.log('   1. npm install');
  console.log('   2. npm run dev');
  console.log('\n');
  
  rl.close();
}
