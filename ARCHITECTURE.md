# 🏗️ Arquitetura do Sistema ZAPI Comprovantes

## 📊 Diagrama de Fluxo Completo

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         ZAPI COMPROVANTES                               │
│                      Arquitetura Completa                               │
└─────────────────────────────────────────────────────────────────────────┘

                              ENTRADAS
                                 ▲
                    ┌────────────┬┼───────────────┐
                    │            │                │
              ┌─────▼─────┐  ┌──▼──┐        ┌────▼─────┐
              │ WhatsApp  │  │Zapi │        │Dashboard │
              │   Zapi    │  │API  │        │  Upload  │
              └─────┬─────┘  └─────┘        └────┬─────┘
                    │                            │
                    └─────────────┬──────────────┘
                                  │
                            ┌─────▼──────┐
                            │  API Node  │
                            │  Express   │
                            └─────┬──────┘
                                  │
                    ┌─────────────┬┼─────────────┐
                    │             │              │
        ┌───────────▼──────┐  ┌──▼──────────┐  │
        │  Route Handler   │  │  Middleware │  │
        │  - webhook/zapi  │  │  - cors     │  │
        │  - webhook/upload│  │  - helmet   │  │
        │  - data/*        │  │  - rateLimit│  │
        │  - report/*      │  └─────────────┘  │
        └───────────┬──────┘                    │
                    │                            │
                    ▼                            │
        ┌───────────────────────┐               │
        │    CONTROLLERS        │               │
        │ ┌─────────────────┐   │               │
        │ │webhookController│◄──┘               │
        │ │dataController   │                   │
        │ │reportController │                   │
        │ └────────┬────────┘                   │
        └──────────┼────────────────────────────┘
                   │
        ┌──────────┴──────────┬─────────────┐
        ▼                     ▼             ▼
    ┌─────────┐       ┌───────────┐  ┌──────────┐
    │  MODELS │       │ SERVICES  │  │  CONFIG  │
    │         │       │           │  │          │
    │Comprov. │       │OCR Service│  │Database  │
    │WebhookL.│       │ZapiService│  │          │
    └────┬────┘       └─────┬─────┘  └──────┬───┘
         │                  │               │
         │            ┌─────┴─────┐         │
         │            ▼           ▼         │
         │        ┌────────────────────┐    │
         │        │  BIBLIOTECAS/APIs  │    │
         │        │                    │    │
         │        │ • Tesseract.js (OCR)   │
         │        │ • Claude API (IA)      │
         │        │ • pdf-parse            │
         │        │ • Sharp (Imagens)      │
         │        │ • Axios (HTTP)         │
         │        └────────┬───────────┘    │
         │                 │                │
         └─────────────────┼────────────────┘
                           │
                ┌──────────┴──────────┐
                ▼                     ▼
           ┌────────────────┐   ┌──────────────┐
           │    MongoDB     │   │    Zapi API  │
           │   Database     │   │    (Cloud)   │
           │                │   │              │
           │ Collections:   │   │ - Enviar msg │
           │ - comprovantes │   │ - Receber    │
           │ - webhookLogs  │   │ - Status     │
           │                │   │              │
           └────────────────┘   └──────────────┘
                           │
                           ▼
                    RESPOSTAS/SAÍDAS
                           │
                ┌──────────┴──────────┐
                ▼                     ▼
           ┌────────────────┐   ┌──────────────┐
           │   Dashboard    │   │  WhatsApp    │
           │   Web (HTML)   │   │  Response    │
           │                │   │              │
           │ - Gráficos     │   │ Mensagem com │
           │ - Tabelas      │   │ dados        │
           │ - Relatórios   │   │ extraídos    │
           │ - Upload       │   │              │
           └────────────────┘   └──────────────┘
```

---

## 📁 Estrutura de Diretórios

```
zapi/
│
├── src/                              # Código-fonte principal
│   ├── server.js                     # Entrada da aplicação
│   │
│   ├── config/
│   │   └── database.js               # Configuração MongoDB
│   │
│   ├── models/                       # Schemas do MongoDB
│   │   ├── Comprovante.js            # Schema de comprovantes
│   │   └── WebhookLog.js             # Log de webhooks
│   │
│   ├── controllers/                  # Controladores (lógica das rotas)
│   │   ├── webhookController.js      # Receber e processar webhooks
│   │   ├── dataController.js         # Gerenciar dados de comprovantes
│   │   └── reportController.js       # Gerar relatórios
│   │
│   ├── routes/                       # Definição de rotas
│   │   ├── webhook.js                # POST /api/webhook/*
│   │   ├── data.js                   # GET /api/data/*
│   │   └── report.js                 # GET /api/report/*
│   │
│   ├── services/                     # Serviços (lógica de negócio)
│   │   ├── ocrService.js             # OCR com Tesseract.js
│   │   └── zapiService.js            # Integração com Zapi
│   │
│   └── utils/                        # Funções utilitárias
│       └── (para adicionar conforme necessário)
│
├── public/                           # Arquivos estáticos (Frontend)
│   ├── index.html                    # Dashboard HTML
│   ├── css/
│   │   └── style.css                 # Estilos CSS
│   └── js/
│       └── app.js                    # JavaScript do dashboard
│
├── scripts/                          # Scripts utilitários
│   ├── setup.js                      # Setup interativo
│   ├── test-webhook.js               # Teste de webhook
│   └── sync.js                       # Sincronização de dados
│
├── uploads/                          # Arquivos temporários (gitignored)
│
├── package.json                      # Dependências do projeto
├── .env                              # Variáveis de ambiente (gitignored)
├── .env.example                      # Exemplo de .env
├── .gitignore                        # Arquivos ignorados pelo Git
│
├── README.md                         # Documentação completa
├── QUICKSTART.md                     # Guia rápido
├── ARCHITECTURE.md                   # Este arquivo
├── API_EXAMPLES.md                   # Exemplos de requisições
│
└── openapi.json                      # Especificação OpenAPI/Swagger
```

---

## 🔄 Fluxo de Processamento de Comprovante

```
1. RECEPÇÃO
   ├─ WhatsApp envia arquivo para Zapi
   ├─ Zapi valida e envia webhook
   └─ API recebe em POST /webhook/zapi

2. VALIDAÇÃO
   ├─ Verifica campos obrigatórios
   ├─ Valida tipo de arquivo
   └─ Registra no WebhookLog

3. DOWNLOAD
   ├─ Axios faz download do arquivo
   ├─ Salva temporariamente
   └─ Verifica integridade

4. PRÉ-PROCESSAMENTO
   ├─ Para imagens:
   │  ├─ Sharp redimensiona
   │  ├─ Aumenta contraste
   │  └─ Converte para escala de cinza
   └─ Para PDFs:
      ├─ pdf-parse extrai texto
      └─ Se sem texto, tenta OCR em imagens

5. EXTRAÇÃO DE DADOS
   ├─ Tesseract.js faz OCR
   ├─ Claude API analisa (se configurado)
   └─ Regex extrai padrões (fallback)

6. PROCESSAMENTO
   ├─ Extrai valor, data, tipo
   ├─ Identifica banco e conta
   └─ Estrutura dados em JSON

7. ARMAZENAMENTO
   ├─ MongoDB salva em comprovantes_data
   ├─ Indexa por phoneNumber
   └─ Registra timestamp de processamento

8. RESPOSTA
   ├─ Zapiservice.sendMessage() envia ao WhatsApp
   ├─ Formata dados extraídos
   └─ Confirma processamento ao usuário

9. DASHBOARD
   ├─ Frontend atualiza em tempo real
   ├─ Mostra na tabela
   └─ Disponível para download
```

---

## 🧩 Componentes Principais

### Controller - webhookController.js

```
receiveWebhook(req, res)
├─ Valida webhook do Zapi
├─ Cria registro WebhookLog
├─ Chama processarComprovante()
└─ Retorna sucesso/erro

uploadComprovante(req, res)
├─ Valida arquivo (multer)
├─ Cria registro Comprovante
├─ Chama OCR service
└─ Salva resultado

processarComprovante() [PRIVADA]
├─ Download do arquivo
├─ OCR extração
├─ MongoDB salva
├─ Envia WhatsApp
└─ Atualiza WebhookLog
```

### Service - ocrService.js

```
extractFromFile(buffer, mediaType)
├─ Detecta tipo
├─ Chama extractFromImage() ou extractFromPDF()
└─ Retorna dados estruturados

extractFromImage(buffer)
├─ Sharp otimiza imagem
├─ Tesseract.js faz OCR
└─ Retorna texto bruto

extractFromPDF(buffer)
├─ pdf-parse extrai texto
├─ Se vazio, tenta OCR
└─ Retorna texto bruto

parseExtractedText(text)
├─ Se tem Claude Key:
│  └─ analyzeWithClaude()
└─ Senão:
   └─ analyzeWithRegex()
```

### Service - zapiService.js

```
sendMessage(chatId, message)
├─ POST para Z-API
├─ Envia mensagem WhatsApp
└─ Retorna resposta

sendFile(chatId, mediaUrl, caption)
├─ POST para Z-API
├─ Envia arquivo
└─ Retorna resposta

getInstanceInfo()
├─ GET da instância
└─ Retorna status

markAsRead(messageId)
├─ PUT marca lida
└─ Retorna resposta
```

---

## 💾 Modelo de Dados

### Comprovante
```javascript
{
  _id: ObjectId,
  
  // Informações do usuário
  chatId: String,          // ID do chat WhatsApp
  phoneNumber: String,     // Telefone (índice)
  userName: String,        // Nome do usuário
  
  // Arquivo
  fileUrl: String,         // URL original
  fileName: String,        // Nome do arquivo
  fileType: String,        // pdf, png, jpg, jpeg
  
  // Dados extraídos
  extractedData: {
    valor: Number,           // Valor monetário
    data: Date,              // Data da transação
    descricao: String,       // Descrição breve
    tipo: String,            // deposito, saque, transferencia...
    conta: String,           // Conta bancária
    banco: String,           // Nome do banco
    comprovante_id: String,  // ID único do comprovante
    rawText: String          // Texto bruto OCR
  },
  
  // Status
  status: String,          // pendente, processando, concluído, erro
  error: String,           // Mensagem de erro
  processedAt: Date,       // Quando foi processado
  
  // Timestamps
  createdAt: Date,
  updatedAt: Date
}
```

### WebhookLog
```javascript
{
  _id: ObjectId,
  chatId: String,
  phoneNumber: String,
  messageType: String,     // text, image, document
  messageContent: Object,  // Payload original
  mediaUrl: String,
  status: String,          // recebido, processando, concluído, erro
  processResult: Object,   // Resultado do processamento
  error: String,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔐 Segurança

### Medidas Implementadas

1. **Rate Limiting**
   - 100 requisições por 15 minutos
   - Por IP

2. **Helmet.js**
   - Headers de segurança
   - XSS Protection
   - CSRF Protection

3. **CORS**
   - Apenas origens permitidas
   - Métodos específicos

4. **Validação**
   - Tipo de arquivo
   - Tamanho de arquivo
   - Campos obrigatórios

5. **Autenticação**
   - Token Zapi webhook
   - Verificação em .env

---

## ⚡ Performance

### Otimizações

1. **Imagens**
   - Compressão com Sharp
   - Redimensionamento
   - Escala de cinza para OCR

2. **Índices MongoDB**
   ```javascript
   comprovantes_data:
   - phoneNumber (índice único)
   - status
   - createdAt
   ```

3. **Cache**
   - Em memória para dados frequentes
   - TTL em webhook logs

4. **Processamento**
   - Upload assíncrono
   - OCR paralelo
   - Background processing (futuro)

---

## 🔗 Integrações

### Zapi
- **Base URL**: `https://api.z-api.io/instances`
- **Autenticação**: Header `Client-Token`
- **Endpoints**:
  - POST `/send-text` - Enviar mensagem
  - POST `/send-file` - Enviar arquivo
  - GET `/` - Status da instância

### Claude API (Opcional)
- **Modelo**: claude-3-5-sonnet
- **Usar para**: Análise inteligente de comprovantes
- **Input**: Texto bruto do OCR
- **Output**: JSON estruturado

### MongoDB
- **Tipo**: NoSQL Document
- **Collections**: comprovantes_data, webhook_logs
- **Índices**: phoneNumber, status, createdAt

---

## 🚀 Escalabilidade

### Para Crescimento Futuro

1. **Queue de Processamento**
   - Bull com Redis
   - Background workers

2. **Cache Distribuído**
   - Redis para sessões
   - Relatórios em cache

3. **Microserviços**
   - OCR em serviço separado
   - API de análise em serviço

4. **Load Balancing**
   - Nginx reverse proxy
   - Múltiplas instâncias Node

5. **Replicação MongoDB**
   - Replica set
   - Backup automático

---

## 📊 Matriz de Responsabilidades

| Componente | Responsabilidade |
|-----------|-----------------|
| server.js | Inicializar app e middleware |
| routes/* | Definir endpoints |
| controllers/* | Lógica de requisição/resposta |
| services/* | Lógica de negócio |
| models/* | Schema/Validação dados |
| config/* | Configurações |
| public/* | Interface web |

---

## 🧪 Testabilidade

```
├── Unit Tests
│  ├── ocrService
│  ├── zapiService
│  └── dataController
│
├── Integration Tests
│  ├── Webhook → MongoDB
│  ├── Upload → OCR → DB
│  └── API responses
│
└── E2E Tests
   ├── Dashboard
   ├── Full flow
   └── WhatsApp integration
```

---

Este é um projeto bem estruturado, escalável e seguro! 🎉
