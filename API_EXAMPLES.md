# 📡 Exemplos de Requisições da API

Este arquivo contém exemplos prontos para testar a API ZAPI Comprovantes.

## 🔌 Variáveis

Substitua os valores:
- `{BASE_URL}` → `http://localhost:3000/api`
- `{PHONE_NUMBER}` → Número do telefone (ex: 5585987654321)
- `{COMPROVANTE_ID}` → ID do comprovante

---

## 1. WEBHOOK

### POST - Receber Webhook Zapi

```bash
curl --location 'http://localhost:3000/api/webhook/zapi' \
  --header 'Content-Type: application/json' \
  --data '{
    "messages": [
      {
        "chatId": "5585987654321@c.us",
        "phone": "5585987654321",
        "senderName": "João Silva",
        "text": "Enviando comprovante",
        "media": "https://example.com/comprovante.png",
        "mediaType": "image",
        "timestamp": 1704873600
      }
    ]
  }'
```

**Resposta esperada:**
```json
{
  "success": true,
  "message": "Webhook recebido com sucesso",
  "webhookLogId": "67a1b2c3d4e5f6g7h8i9j0k1"
}
```

---

### POST - Upload Manual

```bash
curl --location 'http://localhost:3000/api/webhook/upload' \
  --form 'file=@"/path/to/comprovante.pdf"' \
  --form 'phoneNumber="5585987654321"' \
  --form 'userName="João Silva"'
```

**Resposta esperada:**
```json
{
  "success": true,
  "message": "Comprovante processado com sucesso",
  "data": {
    "_id": "67a1b2c3d4e5f6g7h8i9j0k1",
    "extractedData": {
      "valor": 1250.00,
      "data": "2024-01-15T00:00:00.000Z",
      "descricao": "Depósito bancário",
      "tipo": "deposito",
      "banco": "Itaú",
      "conta": "12345-6"
    },
    "status": "concluído"
  }
}
```

---

### GET - Listar Webhooks

```bash
curl --location 'http://localhost:3000/api/webhook/logs'
```

**Resposta esperada:**
```json
{
  "success": true,
  "logs": [
    {
      "_id": "67a1b2c3d4e5f6g7h8i9j0k1",
      "chatId": "5585987654321@c.us",
      "phoneNumber": "5585987654321",
      "messageType": "image",
      "status": "concluído",
      "processResult": {...},
      "createdAt": "2024-01-22T10:30:00.000Z"
    }
  ]
}
```

---

## 2. DATA - COMPROVANTES

### GET - Listar Todos (com Paginação)

```bash
curl --location 'http://localhost:3000/api/data/comprovantes?page=1&limit=10'
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "67a1b2c3d4e5f6g7h8i9j0k1",
      "chatId": "5585987654321@c.us",
      "phoneNumber": "5585987654321",
      "userName": "João Silva",
      "fileName": "comprovante.pdf",
      "fileType": "pdf",
      "extractedData": {
        "valor": 1250.00,
        "data": "2024-01-15T00:00:00.000Z",
        "descricao": "Depósito",
        "tipo": "deposito",
        "banco": "Itaú",
        "conta": "12345-6"
      },
      "status": "concluído",
      "processedAt": "2024-01-22T10:30:00.000Z",
      "createdAt": "2024-01-22T10:25:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "pages": 5
  }
}
```

---

### GET - Detalhes de Um Comprovante

```bash
curl --location 'http://localhost:3000/api/data/comprovantes/67a1b2c3d4e5f6g7h8i9j0k1'
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": {
    "_id": "67a1b2c3d4e5f6g7h8i9j0k1",
    "phoneNumber": "5585987654321",
    "userName": "João Silva",
    "extractedData": {
      "valor": 1250.00,
      "data": "2024-01-15T00:00:00.000Z",
      "descricao": "Depósito",
      "tipo": "deposito",
      "banco": "Itaú",
      "conta": "12345-6",
      "comprovante_id": "COMP123456",
      "rawText": "Texto extraído do OCR..."
    },
    "status": "concluído",
    "processedAt": "2024-01-22T10:30:00.000Z"
  }
}
```

---

### GET - Comprovantes por Usuário

```bash
curl --location 'http://localhost:3000/api/data/usuario/5585987654321?page=1&limit=20'
```

**Resposta esperada:**
```json
{
  "success": true,
  "phoneNumber": "5585987654321",
  "data": [
    {
      "_id": "67a1b2c3d4e5f6g7h8i9j0k1",
      "fileName": "comp1.pdf",
      "extractedData": {
        "valor": 1250.00,
        "data": "2024-01-15T00:00:00.000Z"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 15,
    "pages": 1
  }
}
```

---

### GET - Resumo Financeiro

```bash
curl --location 'http://localhost:3000/api/data/resumo/5585987654321'
```

**Resposta esperada:**
```json
{
  "success": true,
  "phoneNumber": "5585987654321",
  "resumo": {
    "totalComprovantes": 15,
    "totalValor": 25000.50,
    "porTipo": {
      "deposito": 15000.00,
      "saque": 10000.50
    },
    "porBanco": {
      "Itaú": 15000.00,
      "Bradesco": 10000.50
    },
    "dataRange": {
      "primeira": "2024-01-01T00:00:00.000Z",
      "ultima": "2024-01-20T00:00:00.000Z"
    },
    "detalhes": [
      {
        "id": "67a1b2c3d4e5f6g7h8i9j0k1",
        "valor": 1250.00,
        "data": "2024-01-15T00:00:00.000Z",
        "tipo": "deposito",
        "banco": "Itaú"
      }
    ]
  }
}
```

---

### DELETE - Deletar Comprovante

```bash
curl --location --request DELETE 'http://localhost:3000/api/data/comprovantes/67a1b2c3d4e5f6g7h8i9j0k1'
```

**Resposta esperada:**
```json
{
  "success": true,
  "message": "Comprovante deletado com sucesso"
}
```

---

## 3. RELATÓRIOS

### GET - Relatório JSON

```bash
curl --location 'http://localhost:3000/api/report/json/5585987654321' \
  --output relatorio.json
```

**Resposta esperada:**
```json
{
  "success": true,
  "report": {
    "usuario": "5585987654321",
    "dataGerada": "2024-01-22T11:00:00.000Z",
    "totalComprovantes": 15,
    "comprovantes": [
      {
        "id": "67a1b2c3d4e5f6g7h8i9j0k1",
        "fileName": "comp1.pdf",
        "fileType": "pdf",
        "processedAt": "2024-01-22T10:30:00.000Z",
        "dados": {
          "valor": 1250.00,
          "data": "2024-01-15T00:00:00.000Z",
          "tipo": "deposito"
        }
      }
    ]
  }
}
```

---

### GET - Relatório CSV

```bash
curl --location 'http://localhost:3000/api/report/csv/5585987654321' \
  --output relatorio.csv
```

**Conteúdo do arquivo (exemplo):**
```
ID,Arquivo,Data Processamento,Valor,Data,Tipo,Banco,Conta,Descrição
67a1b2c3d4e5f6g7h8i9j0k1,comp1.pdf,22/01/2024,1250.00,15/01/2024,deposito,Itaú,12345-6,Depósito
67a1b2c3d4e5f6g7h8i9j0k2,comp2.png,21/01/2024,750.50,14/01/2024,saque,Bradesco,98765-4,Saque
```

---

### GET - Relatório PDF

```bash
curl --location 'http://localhost:3000/api/report/pdf/5585987654321' \
  --output relatorio.pdf
```

---

### POST - Enviar Relatório via WhatsApp (Resumo)

```bash
curl --location --request POST 'http://localhost:3000/api/report/enviar-whatsapp/5585987654321' \
  --header 'Content-Type: application/json' \
  --data '{
    "format": "resumo"
  }'
```

**Resposta esperada:**
```json
{
  "success": true,
  "message": "Relatório enviado via WhatsApp",
  "comprovantesEnviados": 15
}
```

**Mensagem no WhatsApp:**
```
📊 *Resumo de Comprovantes*

👤 *Usuário:* 5585987654321
📄 *Total de Comprovantes:* 15
💰 *Valor Total:* R$ 25.000,50
📅 *Data do Relatório:* 22/01/2024

Para mais detalhes, acesse a plataforma.
```

---

### POST - Enviar Relatório via WhatsApp (Detalhado)

```bash
curl --location --request POST 'http://localhost:3000/api/report/enviar-whatsapp/5585987654321' \
  --header 'Content-Type: application/json' \
  --data '{
    "format": "detalhado"
  }'
```

**Mensagem no WhatsApp (parcial):**
```
📋 *Relatório Detalhado de Comprovantes*

1. comp1.pdf
   💰 Valor: R$ 1.250,00
   📅 Data: 15/01/2024
   🏦 Banco: Itaú

2. comp2.png
   💰 Valor: R$ 750,50
   📅 Data: 14/01/2024
   🏦 Banco: Bradesco

...
```

---

## 4. HEALTH CHECK

### GET - Status da API

```bash
curl --location 'http://localhost:3000/health'
```

**Resposta esperada:**
```json
{
  "status": "API running",
  "timestamp": "2024-01-22T11:00:00.000Z"
}
```

---

## 📋 Postman Collection

Você pode importar esta coleção no Postman:

```json
{
  "info": {
    "name": "ZAPI Comprovantes API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Webhook Zapi",
      "request": {
        "method": "POST",
        "url": {
          "raw": "http://localhost:3000/api/webhook/zapi",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["api", "webhook", "zapi"]
        }
      }
    }
  ]
}
```

---

## ⚙️ Tratamento de Erros

### Erro 400 - Requisição Inválida

```json
{
  "error": "Nenhuma mensagem recebida",
  "status": 400
}
```

### Erro 404 - Não Encontrado

```json
{
  "error": "Comprovante não encontrado",
  "status": 404
}
```

### Erro 500 - Erro Interno

```json
{
  "error": "Erro ao processar webhook",
  "details": "Mensagem de erro específica"
}
```

---

## 🧪 Testar Tudo com um Script

```bash
#!/bin/bash

BASE_URL="http://localhost:3000/api"
PHONE="5585987654321"

echo "1. Testando webhook..."
curl -X POST $BASE_URL/webhook/zapi \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"chatId":"'$PHONE'@c.us","phone":"'$PHONE'","senderName":"Teste"}]}'

echo -e "\n2. Listando comprovantes..."
curl -X GET "$BASE_URL/data/comprovantes?limit=1"

echo -e "\n3. Testando resumo..."
curl -X GET $BASE_URL/data/resumo/$PHONE

echo -e "\n✅ Testes concluídos!\n"
```

---

## 📝 Notas

- Substitua valores de exemplo pelos reais
- Todos os horários estão em UTC (ISO 8601)
- Rate limit: 100 requisições/15 minutos
- Máximo de arquivo: 50 MB
