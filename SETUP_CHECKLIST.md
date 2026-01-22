# ✅ ZAPI Comprovantes - Checklist de Configuração

Siga este checklist para colocar a aplicação em funcionamento.

---

## 📋 Pré-requisitos

- [ ] Node.js 16+ instalado
- [ ] npm ou yarn instalado
- [ ] MongoDB instalado ou conta MongoDB Atlas
- [ ] Conta Zapi (https://z-api.io)
- [ ] Opcional: API Key do Claude (para análise inteligente)

**Verificar instalação:**
```bash
node --version      # Deve mostrar v16+
npm --version       # Deve mostrar 8+
mongod --version    # MongoDB (se instalado localmente)
```

---

## 🚀 Fase 1: Preparação (5 min)

- [ ] Clonar/extrair projeto para `c:\Users\Gabriel\OneDrive\Desktop\zapi`
- [ ] Abrir terminal neste diretório
- [ ] Verificar que todos os arquivos foram criados
  ```bash
  ls -la
  ```
- [ ] Verifique que vê: `src/`, `public/`, `package.json`, etc

---

## 📦 Fase 2: Instalar Dependências (2-5 min)

- [ ] Instalar npm packages
  ```bash
  npm install
  ```
- [ ] Aguardar conclusão (pode levar 5+ min)
- [ ] Verificar que `node_modules` foi criado
- [ ] Verifique também que não há erros críticos

---

## ⚙️ Fase 3: Configuração do Ambiente (5 min)

### Opção A: Setup Interativo (Recomendado)

- [ ] Execute o setup
  ```bash
  npm run setup
  ```
- [ ] Responda as perguntas:
  - Porta: **3000** (padrão)
  - Ambiente: **development**
  - MongoDB URI: **mongodb://localhost:27017/zapi-db** (local) ou sua URI
  - Zapi API Key: (deixar em branco por enquanto)
  - Zapi Instance ID: (deixar em branco por enquanto)
  - Zapi Webhook Token: (deixar em branco por enquanto)
  - Claude API Key: (opcional, deixar em branco)

### Opção B: Manual

- [ ] Copie `.env.example` para `.env`
  ```bash
  cp .env.example .env
  ```
- [ ] Edite `.env` com seus dados
  ```
  PORT=3000
  NODE_ENV=development
  MONGODB_URI=mongodb://localhost:27017/zapi-db
  ```

**Resultado:** Arquivo `.env` criado

---

## 🗄️ Fase 4: Banco de Dados (2-5 min)

### Opção A: MongoDB Local

- [ ] Abra novo terminal
- [ ] Inicie MongoDB
  ```bash
  mongod
  ```
- [ ] Deixe rodando (não feche este terminal)
- [ ] De volta ao terminal original, continue

### Opção B: MongoDB Atlas (Cloud)

- [ ] Vá para https://www.mongodb.com/cloud/atlas
- [ ] Crie conta gratuita
- [ ] Crie um cluster
- [ ] Copie a connection string
- [ ] Cole em `.env` como `MONGODB_URI`

**Verificar:** Você deve ter `MONGODB_URI` configurado no `.env`

---

## ✨ Fase 5: Iniciar Servidor (1 min)

- [ ] Inicie servidor em desenvolvimento
  ```bash
  npm run dev
  ```
- [ ] Aguarde mensagem: `🚀 Servidor rodando na porta 3000`
- [ ] Verifique: `✓ Conectado ao MongoDB`

**Resultado:** Servidor rodando na porta 3000

---

## 🌐 Fase 6: Acessar Dashboard (1 min)

- [ ] Abra navegador
- [ ] Acesse: **http://localhost:3000**
- [ ] Você deve ver:
  - [ ] Logo "ZAPI Comprovantes" no topo
  - [ ] Menu no lado esquerdo
  - [ ] Dashboard com estatísticas
  - [ ] Sem erros vermelhos no console (F12)

---

## 🧪 Fase 7: Testar Webhook (2 min)

- [ ] Abra novo terminal (3º terminal)
- [ ] Execute teste
  ```bash
  npm run test-webhook
  ```
- [ ] Você deve ver:
  ```
  ✅ Sucesso!
  Resposta: { success: true, ... }
  ```

**Se não funcionou:**
- [ ] Verifique que servidor está rodando (Fase 5)
- [ ] Verifique que MongoDB está conectado
- [ ] Veja os logs no terminal do servidor

---

## 🔌 Fase 8: Configurar Zapi (5-10 min)

**Pré-requisito:** Ter conta Zapi com instância ativa

### 8.1: Obter Credenciais

- [ ] Vá para https://app.z-api.io
- [ ] Faça login
- [ ] Vá para "Instâncias"
- [ ] Copie:
  - [ ] `API Key` → `.env` como `ZAPI_API_KEY`
  - [ ] `Instance ID` → `.env` como `ZAPI_INSTANCE_ID`

### 8.2: Configurar Webhook

- [ ] No painel Zapi, vá para "Webhooks"
- [ ] Clique "Adicionar Webhook"
- [ ] Configure:
  - [ ] **URL**: `http://localhost:3000/api/webhook/zapi`
  - [ ] **Eventos**: Marque "Mensagens Recebidas" e "Arquivos Recebidos"
- [ ] Salve
- [ ] Copie o **Token** fornecido
- [ ] Cole em `.env` como `ZAPI_WEBHOOK_TOKEN`

### 8.3: Testar Integração

- [ ] Reinicie servidor (Ctrl+C, depois `npm run dev`)
- [ ] Espere conectar ao MongoDB
- [ ] Teste webhook novamente
  ```bash
  npm run test-webhook
  ```

---

## 🤖 Fase 9: Configurar Claude API (Opcional)

Para análise inteligente de comprovantes:

- [ ] Vá para https://console.anthropic.com
- [ ] Crie conta e vá para "API Keys"
- [ ] Copie uma API Key
- [ ] Cole em `.env` como `CLAUDE_API_KEY`
- [ ] Reinicie servidor

**Sem Claude:**
- [ ] OCR funcionará com regex (mais básico)
- [ ] Claude é opcional, sistema funciona sem

---

## 📊 Fase 10: Teste Completo (5 min)

### 10.1: Upload Manual

- [ ] Vá para http://localhost:3000
- [ ] Clique em "Upload" no menu
- [ ] Selecione ou arraste um arquivo de teste (PNG, JPG ou PDF)
- [ ] Preencha número de telefone: `5585987654321`
- [ ] Clique "Processar Comprovantes"
- [ ] Aguarde processamento
- [ ] Verifique se apareceu na lista

### 10.2: Ver Dados

- [ ] Vá para "Comprovantes"
- [ ] Você deve ver o arquivo processado
- [ ] Clique em "Ver" para ver detalhes extraídos
- [ ] Verifique se dados estão corretos

### 10.3: Gerar Relatório

- [ ] Vá para "Relatórios"
- [ ] Informe telefone: `5585987654321`
- [ ] Selecione formato: JSON
- [ ] Clique "Gerar Relatório"
- [ ] Um arquivo deve fazer download

---

## 🔍 Fase 11: Verificação de Erros

Se algo não funcionou:

### Erro ao instalar npm
```bash
npm cache clean --force
npm install
```

### Erro ao conectar MongoDB
- [ ] Verifique se `mongod` está rodando
- [ ] Ou use MongoDB Atlas (cloud)
- [ ] Verifique `MONGODB_URI` no `.env`

### Erro no dashboard
- [ ] Abra DevTools (F12)
- [ ] Veja aba "Console" para erros
- [ ] Veja aba "Network" para requisições falhas

### Erro na API
- [ ] Veja logs no terminal do servidor
- [ ] Procure por `❌` ou `Error`

### Tesseract.js não instala
- [ ] Pode levar tempo na primeira instalação
- [ ] Tente novamente: `npm install`
- [ ] Se continuar, pode remover: `npm remove tesseract.js`

---

## 🎉 Fase 12: Sucesso!

Se chegou aqui, tudo está funcionando! ✅

### Verificações Finais

- [ ] Servidor rodando: `npm run dev` (terminal 1)
- [ ] MongoDB rodando: `mongod` (terminal 2)
- [ ] Dashboard acessível: http://localhost:3000
- [ ] Webhook testado: `npm run test-webhook`
- [ ] Upload funcionando
- [ ] Dados sendo extraídos
- [ ] Dashboard mostrando dados

### Próximos Passos

1. **Ler documentação:**
   - [ ] Ler [API_EXAMPLES.md](API_EXAMPLES.md) para usar API
   - [ ] Ler [ARCHITECTURE.md](ARCHITECTURE.md) para entender design

2. **Usar em produção:**
   - [ ] Ler [DEPLOY.md](DEPLOY.md)
   - [ ] Escolher plataforma (Heroku, Railway, etc)
   - [ ] Fazer deploy

3. **Customizar:**
   - [ ] Modificar estilos do dashboard
   - [ ] Adicionar mais campos de extração
   - [ ] Integrar com outros bancos

---

## 🔄 Troubleshooting Rápido

| Problema | Solução |
|----------|---------|
| "Cannot find module" | `npm install` |
| "MongoDB connection failed" | Inicie `mongod` ou use Atlas |
| "Port 3000 already in use" | Mude PORT em `.env` |
| "Webhook not received" | Verifique URL no painel Zapi |
| "OCR muito lento" | Normal na primeira execução |
| "Claude API not working" | É opcional, teste sem ela |

---

## 📝 Notas

- **Tempo total:** ~30 minutos na primeira vez
- **Depois:** ~5 minutos para iniciar
- **Requisitos mínimos:** Node.js, npm, MongoDB
- **Recomendado:** VS Code, Postman

---

## ✅ Checklist Final

Marque todos para confirmar conclusão:

- [ ] Node.js 16+ instalado
- [ ] npm instalado
- [ ] Projeto em `zapi/`
- [ ] `npm install` executado
- [ ] `.env` configurado
- [ ] MongoDB iniciado
- [ ] Servidor rodando (`npm run dev`)
- [ ] Dashboard acessível (http://localhost:3000)
- [ ] Webhook testado (`npm run test-webhook`)
- [ ] Zapi configurado (opcional)
- [ ] Claude configurado (opcional)
- [ ] Upload testado
- [ ] Dados extraídos
- [ ] Relatórios funcionando

---

## 🎓 Como Usar

### Dashboard
- **Dashboard**: Ver estatísticas
- **Comprovantes**: Ver lista completa
- **Usuários**: Resumo por usuário
- **Upload**: Enviar arquivos
- **Relatórios**: Gerar reports

### Linha de Comando
```bash
npm run dev           # Iniciar dev
npm start             # Iniciar prod
npm run test-webhook  # Testar webhook
npm run sync          # Sincronizar dados
npm run setup         # Setup inicial
```

### API
```bash
curl http://localhost:3000/api/data/comprovantes
curl http://localhost:3000/api/health
# Ver API_EXAMPLES.md para mais
```

---

**Parabéns! 🎉 Você agora tem uma API ZAPI Comprovantes totalmente funcional!**

Para dúvidas, consulte a documentação:
- [README.md](README.md)
- [QUICKSTART.md](QUICKSTART.md)
- [API_EXAMPLES.md](API_EXAMPLES.md)
