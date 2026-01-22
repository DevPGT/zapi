# 🚀 Guia Rápido de Início

## 1️⃣ Instalação Rápida (5 minutos)

```bash
# Entrar no diretório
cd zapi

# Instalar dependências
npm install

# Executar setup interativo
npm run setup

# Iniciar servidor em modo desenvolvimento
npm run dev
```

O servidor estará rodando em: **http://localhost:3000**

## 2️⃣ Acessar o Dashboard

Abra seu navegador e vá para:
```
http://localhost:3000
```

Você verá:
- 📊 Dashboard com estatísticas
- 📄 Lista de comprovantes
- 👥 Usuários e seus dados
- 📤 Upload manual de arquivos
- 📋 Geração de relatórios

## 3️⃣ Configurar Webhook do Zapi

### No painel Zapi (https://app.z-api.io):

1. Vá para **Integrações > Webhooks**
2. Clique em **Adicionar Webhook**
3. Configure:
   - **URL**: `https://seu-dominio.com/api/webhook/zapi`
   - **Eventos**: Marque "Mensagens Recebidas" e "Arquivos Recebidos"
4. Copie o **Token** e adicione ao `.env`

### No arquivo `.env`:

```env
ZAPI_API_KEY=sua_api_key
ZAPI_INSTANCE_ID=seu_instance_id
ZAPI_WEBHOOK_TOKEN=seu_webhook_token
```

## 4️⃣ Testar Webhook Localmente

```bash
# Em outro terminal, execute:
npm run test-webhook

# Você verá a resposta:
# ✅ Sucesso!
# Resposta: { success: true, ... }
```

## 5️⃣ Usar a API

### Exemplo: Upload de Comprovante

```bash
curl -X POST http://localhost:3000/api/webhook/upload \
  -F "file=@comprovante.pdf" \
  -F "phoneNumber=5585987654321" \
  -F "userName=João Silva"
```

### Exemplo: Listar Comprovantes

```bash
curl http://localhost:3000/api/data/comprovantes
```

### Exemplo: Gerar Relatório

```bash
curl http://localhost:3000/api/report/json/5585987654321 > relatorio.json
```

## 6️⃣ Comandos Úteis

```bash
# Modo desenvolvimento (auto-reload)
npm run dev

# Modo produção
npm start

# Testar webhook
npm run test-webhook

# Sincronizar dados (limpar antigos)
npm run sync

# Executar testes
npm test
```

## 7️⃣ Estrutura de Arquivos

```
zapi/
├── src/
│   ├── server.js              # Servidor principal
│   ├── config/
│   │   └── database.js        # Conexão MongoDB
│   ├── models/
│   │   ├── Comprovante.js     # Schema de comprovantes
│   │   └── WebhookLog.js      # Log de webhooks
│   ├── controllers/
│   │   ├── webhookController.js
│   │   ├── dataController.js
│   │   └── reportController.js
│   ├── services/
│   │   ├── zapiService.js     # Integração com Zapi
│   │   └── ocrService.js      # Extração de dados
│   ├── routes/
│   │   ├── webhook.js
│   │   ├── data.js
│   │   └── report.js
│   └── utils/
├── public/
│   ├── index.html             # Dashboard web
│   ├── css/style.css          # Estilos
│   └── js/app.js              # JavaScript frontend
├── scripts/
│   ├── setup.js               # Setup inicial
│   ├── test-webhook.js        # Teste de webhook
│   └── sync.js                # Sincronização
├── .env.example               # Variáveis de ambiente
├── package.json               # Dependências
├── README.md                  # Documentação completa
└── openapi.json               # Documentação OpenAPI
```

## 8️⃣ Fluxo de Processamento

```
WhatsApp (Zapi)
    ↓
Webhook recebe arquivo
    ↓
Sistema baixa arquivo
    ↓
OCR extrai texto (Tesseract.js)
    ↓
Claude API analisa (opcional)
    ↓
Dados salvos no MongoDB
    ↓
Resposta enviada ao WhatsApp
    ↓
Dashboard mostra dados
```

## 9️⃣ Dados Extraídos

Cada comprovante processado retorna:

```json
{
  "valor": 1250.00,
  "data": "2024-01-15",
  "descricao": "Depósito bancário",
  "tipo": "deposito",
  "banco": "Itaú",
  "conta": "12345-6",
  "comprovante_id": "COMP123456"
}
```

## 🔟 Troubleshooting

### ❌ "Cannot find module 'express'"
```bash
npm install
```

### ❌ "MongoDB connection failed"
```bash
# Verifique se MongoDB está rodando
mongod

# Ou use MongoDB Atlas (cloud):
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/dbname
```

### ❌ "OCR não funciona"
```bash
# Instalação pode demorar, espere a compilação:
npm install tesseract.js --save --no-save
```

### ❌ "Webhook não recebe mensagens"
1. Verifique URL no painel Zapi
2. Confirme token no `.env`
3. Teste com: `npm run test-webhook`

## 📱 Exemplo de Mensagem no WhatsApp

**Usuário envia:**
```
[Imagem de comprovante bancário]
```

**Bot responde:**
```
📋 *Comprovante Processado com Sucesso!*

💰 *Valor:* R$ 1.250,00
📅 *Data:* 15/01/2024
📝 *Descrição:* Depósito bancário
🏦 *Tipo:* Deposito
🏢 *Banco:* Itaú
💳 *Conta:* 12345-6

Os dados foram armazenados com sucesso na plataforma!
```

## 💡 Dicas Importantes

✅ **Para melhor OCR**: Imagens legíveis e bem iluminadas  
✅ **Claude API**: Use para análise inteligente de comprovantes complexos  
✅ **Webhook Token**: Mude em produção para melhorar segurança  
✅ **Rate Limiting**: 100 requisições/15min, aumente se necessário  
✅ **Logs**: Verifique console para debug de erros  

## 🔗 Links Úteis

- 📚 [Documentação Zapi](https://docs.z-api.io)
- 🤖 [Claude API Docs](https://docs.anthropic.com)
- 🍃 [MongoDB Docs](https://docs.mongodb.com)
- 🎨 [Express Docs](https://expressjs.com)

## 📞 Precisa de Ajuda?

1. Verifique os logs no terminal
2. Teste a API com cURL
3. Revise o README.md completo
4. Consulte a documentação OpenAPI em `openapi.json`

---

**Você está pronto para começar! 🎉**

Execute `npm run dev` e abra http://localhost:3000
