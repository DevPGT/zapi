# 📱 ZAPI Comprovantes - API de Processamento de Webhooks

Uma solução completa para receber webhooks do Zapi (WhatsApp), processar comprovantes (imagens e PDFs), extrair dados com OCR/IA e armazenar em banco de dados com interface web intuitiva.

## 🎯 Funcionalidades Principais

- ✅ **Webhook Zapi**: Recebe mensagens do WhatsApp em tempo real
- 📄 **OCR/Extração**: Processa imagens PNG/JPG e PDFs com Tesseract.js
- 🤖 **IA Inteligente**: Usa Claude API para análise estruturada de comprovantes
- 💾 **Banco de Dados**: Armazena dados em MongoDB com estrutura otimizada
- 🎨 **Dashboard**: Interface web responsiva para visualizar e gerenciar dados
- 📊 **Relatórios**: Gera relatórios em JSON, CSV e PDF
- 📱 **WhatsApp Response**: Retorna dados extraídos automaticamente via WhatsApp
- 👥 **Gestão de Usuários**: Rastreamento de comprovantes por usuário

## 📋 Pré-requisitos

- Node.js 16+ e npm
- MongoDB (local ou cloud)
- Conta Zapi com webhook configurado
- API Key do Claude (opcional, para análise inteligente)

## 🚀 Instalação

### 1. Clonar/Extrair o projeto

```bash
cd zapi
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Configurar variáveis de ambiente

Copie `.env.example` para `.env` e preencha com suas credenciais:

```bash
cp .env.example .env
```

**Variáveis necessárias:**

```env
# Servidor
PORT=3000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/zapi-db

# Zapi (obtenha em https://z-api.io)
ZAPI_API_KEY=your_api_key_here
ZAPI_INSTANCE_ID=your_instance_id_here
ZAPI_WEBHOOK_TOKEN=your_webhook_token_here

# Claude API (opcional)
CLAUDE_API_KEY=sk-ant-xxxxx

# Configurações
MAX_FILE_SIZE=50000000
ALLOWED_EXTENSIONS=pdf,png,jpg,jpeg
```

### 4. Iniciar o servidor

**Desenvolvimento (com auto-reload):**
```bash
npm run dev
```

**Produção:**
```bash
npm start
```

O servidor estará disponível em: `http://localhost:3000`

## 📚 Documentação da API

### Webhook Zapi

**POST** `/api/webhook/zapi`

Recebe webhooks do Zapi com mensagens do WhatsApp.

**Payload esperado:**
```json
{
  "messages": [
    {
      "chatId": "5585987654321@c.us",
      "phone": "5585987654321",
      "senderName": "João Silva",
      "text": "Olá",
      "media": "https://media-url.com/image.png",
      "mediaType": "image",
      "timestamp": 1704873600
    }
  ]
}
```

### Upload Manual

**POST** `/api/webhook/upload`

Upload manual de arquivos para processamento.

**FormData:**
```
- file: arquivo (PNG, JPG, PDF)
- phoneNumber: número do usuário (obrigatório)
- userName: nome do usuário (opcional)
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "_id": "67a1b2c3d4e5f6g7h8i9j0k1",
    "extractedData": {
      "valor": 1250.00,
      "data": "2024-01-15",
      "descricao": "Depósito bancário",
      "tipo": "deposito",
      "banco": "Itaú",
      "conta": "12345-6"
    },
    "status": "concluído"
  }
}
```

### Listar Comprovantes

**GET** `/api/data/comprovantes?page=1&limit=10`

**Resposta:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "pages": 5
  }
}
```

### Comprovantes por Usuário

**GET** `/api/data/usuario/{phoneNumber}`

Lista comprovantes de um usuário específico.

### Resumo Financeiro

**GET** `/api/data/resumo/{phoneNumber}`

**Resposta:**
```json
{
  "success": true,
  "resumo": {
    "totalComprovantes": 15,
    "totalValor": 25000.50,
    "porTipo": {
      "deposito": 15000,
      "saque": 10000.50
    },
    "porBanco": {
      "Itaú": 25000.50
    },
    "dataRange": {
      "primeira": "2024-01-01",
      "ultima": "2024-01-20"
    },
    "detalhes": [...]
  }
}
```

### Gerar Relatórios

**GET** `/api/report/json/{phoneNumber}`
**GET** `/api/report/csv/{phoneNumber}`
**GET** `/api/report/pdf/{phoneNumber}`

Gera relatórios nos formatos especificados.

### Enviar via WhatsApp

**POST** `/api/report/enviar-whatsapp/{phoneNumber}`

```json
{
  "format": "resumo"
}
```

Formatos: `resumo`, `detalhado`

## 🔗 Configurar Webhook no Zapi

1. Acesse o painel do Zapi: https://app.z-api.io
2. Vá para "Integrações" > "Webhooks"
3. Configure o webhook com a seguinte URL:

```
https://seu-dominio.com/api/webhook/zapi
```

4. Selecione os eventos:
   - ✅ Mensagens Recebidas
   - ✅ Arquivos/Mídia Recebidos

5. Copie o token do webhook e adicione ao `.env`

## 🎨 Interface Web

Acesse `http://localhost:3000` para acessar o dashboard.

**Páginas disponíveis:**

### Dashboard
- Estatísticas gerais (total de comprovantes, valor total, processados, erros)
- Últimos comprovantes processados
- Atualização em tempo real

### Comprovantes
- Lista completa de todos os comprovantes
- Filtros por usuário e status
- Visualização de detalhes
- Opção de deletar registros

### Usuários
- Resumo de comprovantes por usuário
- Valor total processado
- Últimas atualizações
- Ver detalhes por usuário

### Upload Manual
- Drag-and-drop para envio de arquivos
- Suporte a múltiplos arquivos
- Processamento em lote

### Relatórios
- Gerar relatórios em JSON, CSV ou PDF
- Enviar resumos via WhatsApp
- Formatos: resumo ou detalhado

## 🧠 Processamento de Comprovantes

### Fluxo de Extração

1. **Recebimento**: Webhook recebe arquivo do WhatsApp
2. **Download**: Sistema baixa o arquivo
3. **Processamento**:
   - Para imagens: OCR com Tesseract.js
   - Para PDFs: Extração de texto com pdf-parse
4. **Análise**:
   - Com IA (Claude): Análise estruturada e inteligente
   - Sem IA: Padrões de regex para extração
5. **Armazenamento**: Dados salvos no MongoDB
6. **Resposta**: Mensagem automática retorna ao usuário

### Dados Extraídos

```json
{
  "valor": 1250.00,
  "data": "2024-01-15T00:00:00.000Z",
  "descricao": "Depósito bancário",
  "tipo": "deposito",
  "conta": "12345-6",
  "banco": "Itaú",
  "comprovante_id": "COMP123456",
  "rawText": "Texto bruto do OCR..."
}
```

## 📊 Estrutura do Banco de Dados

### Coleção: comprovantes_data

```javascript
{
  _id: ObjectId,
  chatId: String,           // ID do chat WhatsApp
  phoneNumber: String,      // Número do usuário
  userName: String,         // Nome do usuário
  fileUrl: String,          // URL do arquivo original
  fileName: String,         // Nome do arquivo
  fileType: String,         // pdf, png, jpg, jpeg
  extractedData: {          // Dados extraídos
    valor: Number,
    data: Date,
    descricao: String,
    tipo: String,
    conta: String,
    banco: String,
    comprovante_id: String,
    rawText: String
  },
  status: String,           // pendente, processando, concluído, erro
  error: String,            // Mensagem de erro
  processedAt: Date,        // Data de processamento
  createdAt: Date,
  updatedAt: Date
}
```

### Coleção: webhook_logs

```javascript
{
  _id: ObjectId,
  chatId: String,
  phoneNumber: String,
  messageType: String,      // text, image, document
  messageContent: Object,
  mediaUrl: String,
  status: String,           // recebido, processando, concluído, erro
  processResult: Object,
  error: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔐 Segurança

- Validação de MIME types para uploads
- Rate limiting (100 requisições/15min)
- Helmet.js para headers de segurança
- CORS configurado
- Dados sensíveis em variáveis de ambiente

## ⚙️ Configurações Avançadas

### Customizar Extração de Dados

Edite `src/services/ocrService.js`:

```javascript
const analyzeWithRegex = (text) => {
  // Adicione seus padrões aqui
  const customPattern = /seu_padrão/;
  // ...
}
```

### Integrar com Outras APIs

Modifique `src/services/zapiService.js` para adicionar novos métodos de envio.

## 🐛 Troubleshooting

### Erro ao conectar MongoDB
```
Certifique-se de que o MongoDB está rodando:
mongod
```

### OCR não extrai texto
```
Verifique se a imagem está legível
Tente redimensionar com Sharp antes do OCR
```

### Webhook não recebe mensagens
```
1. Confirme a URL no painel Zapi
2. Verifique o token do webhook
3. Confirme que a instância está ativa
```

## 📈 Performance

- Compressão de imagens antes do OCR
- Cache em memória para dados frequentes
- Processamento em background com queues (futuro)
- Índices otimizados no MongoDB

## 🚀 Deploy

### Heroku

```bash
heroku create seu-app-name
heroku config:set MONGODB_URI=seu_mongodb_uri
heroku config:set ZAPI_API_KEY=sua_chave
git push heroku main
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 📝 Changelog

### v1.0.0 (2024-01-22)
- ✅ Implementação inicial
- ✅ Webhook Zapi
- ✅ OCR com Tesseract.js
- ✅ Dashboard completo
- ✅ Relatórios
- ✅ WhatsApp Response

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique a documentação do Zapi: https://docs.z-api.io
2. Teste as APIs com Postman/Insomnia
3. Revise os logs do servidor

## 📄 Licença

MIT

## 👨‍💻 Autor

Gabriel - 2024

---

**Desenvolvido com ❤️ para simplificar o processamento de comprovantes bancários.**
