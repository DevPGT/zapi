# 🚀 Guia de Deploy

Instruções para colocar a aplicação em produção.

---

## 📋 Pré-requisitos

- Node.js 16+ instalado
- Conta em um serviço de hospedagem (Heroku, Railway, Render, AWS, etc)
- MongoDB Atlas (cloud) ou MongoDB instalado
- Credenciais do Zapi
- Domínio (recomendado)

---

## 1️⃣ Deploy no Heroku (Grátis/Pago)

### Passo 1: Criar aplicação

```bash
# Fazer login
heroku login

# Criar app
heroku create seu-app-zapi

# Ou adicionar remoto a projeto existente
heroku git:remote -a seu-app-zapi
```

### Passo 2: Configurar variáveis de ambiente

```bash
heroku config:set PORT=3000
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/zapi-db
heroku config:set ZAPI_API_KEY=sua_api_key
heroku config:set ZAPI_INSTANCE_ID=seu_instance_id
heroku config:set ZAPI_WEBHOOK_TOKEN=seu_webhook_token
heroku config:set CLAUDE_API_KEY=sua_claude_key
```

### Passo 3: Deploy

```bash
# Fazer push para Heroku
git push heroku main

# Ou se branch é main
git push heroku main:main

# Ver logs
heroku logs --tail
```

### Passo 4: Atualizar webhook no Zapi

```
URL: https://seu-app-zapi.herokuapp.com/api/webhook/zapi
Token: seu_webhook_token
```

---

## 2️⃣ Deploy no Railway (Recomendado)

### Passo 1: Setup

```bash
# Instalar Railway CLI
npm i -g @railway/cli

# Fazer login
railway login

# Inicializar projeto
railway init
```

### Passo 2: Conectar MongoDB

No dashboard do Railway:
1. Vá para "Add Service"
2. Selecione "Database"
3. Escolha "MongoDB"
4. A URI será fornecida automaticamente

### Passo 3: Configurar variáveis

No Railway Dashboard, adicione:
```
PORT=3000
NODE_ENV=production
MONGODB_URI=fornecido_pelo_railway
ZAPI_API_KEY=sua_api_key
ZAPI_INSTANCE_ID=seu_instance_id
ZAPI_WEBHOOK_TOKEN=seu_webhook_token
CLAUDE_API_KEY=sua_claude_key
```

### Passo 4: Deploy

```bash
# Deploy automático
git push
```

---

## 3️⃣ Deploy no Render

### Passo 1: Criar conta

Ir para https://render.com

### Passo 2: Conectar GitHub

1. Criar novo Web Service
2. Conectar repositório GitHub
3. Configurar settings:
   - **Name**: zapi-comprovantes
   - **Runtime**: Node
   - **Build command**: `npm install`
   - **Start command**: `npm start`

### Passo 3: Adicionar variáveis de ambiente

```
PORT=3000
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/zapi-db
ZAPI_API_KEY=sua_api_key
ZAPI_INSTANCE_ID=seu_instance_id
ZAPI_WEBHOOK_TOKEN=seu_webhook_token
CLAUDE_API_KEY=sua_claude_key
```

### Passo 4: Deploy automático

Push para GitHub, Render detecta e faz deploy automático.

---

## 4️⃣ Deploy com Docker

### Passo 1: Criar Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copiar package.json
COPY package*.json ./

# Instalar dependências
RUN npm install --production

# Copiar código
COPY . .

# Expor porta
EXPOSE 3000

# Comando de início
CMD ["npm", "start"]
```

### Passo 2: Criar .dockerignore

```
node_modules
npm-debug.log
.git
.gitignore
.env
uploads/*
```

### Passo 3: Build e run local

```bash
# Build
docker build -t zapi-comprovantes .

# Run
docker run -p 3000:3000 \
  -e MONGODB_URI=mongodb://mongo:27017/zapi-db \
  -e ZAPI_API_KEY=sua_api_key \
  zapi-comprovantes
```

### Passo 4: Deploy no Docker Hub / AWS ECR

```bash
# Tag image
docker tag zapi-comprovantes seu-usuario/zapi-comprovantes:latest

# Push
docker push seu-usuario/zapi-comprovantes:latest
```

---

## 5️⃣ Deploy em VPS (AWS, DigitalOcean, Linode)

### Passo 1: Conectar ao servidor

```bash
ssh -i seu-key.pem user@seu-ip
```

### Passo 2: Instalar Node.js

```bash
# Ubuntu/Debian
curl -sL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verificar
node -v
npm -v
```

### Passo 3: Instalar MongoDB

```bash
# Ubuntu/Debian
wget -qO - https://www.mongodb.org/static/pgp/server-5.0.asc | sudo apt-key add -
sudo apt-get install -y mongodb-org

# Iniciar
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Passo 4: Clonar projeto

```bash
git clone seu-repositorio.git
cd zapi
npm install
```

### Passo 5: Configurar .env

```bash
nano .env

# Adicionar:
PORT=3000
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/zapi-db
ZAPI_API_KEY=sua_api_key
# ... outras variáveis
```

### Passo 6: Instalar PM2 (Process Manager)

```bash
sudo npm i -g pm2

# Start
pm2 start src/server.js --name zapi

# Auto-start
pm2 startup
pm2 save
```

### Passo 7: Configurar Nginx

```bash
sudo apt-get install -y nginx

# Editar config
sudo nano /etc/nginx/sites-available/default
```

**Configuração:**
```nginx
upstream zapi {
  server 127.0.0.1:3000;
}

server {
  listen 80;
  server_name seu-dominio.com;

  location / {
    proxy_pass http://zapi;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
```

### Passo 8: SSL com Let's Encrypt

```bash
sudo apt-get install -y certbot python3-certbot-nginx

sudo certbot --nginx -d seu-dominio.com

sudo systemctl restart nginx
```

---

## 6️⃣ Checklist de Deploy

### Antes de ir para Produção

- [ ] Testar localmente tudo funcionando
- [ ] Verificar se NODE_ENV=production
- [ ] Configurar MONGODB_URI com banco seguro
- [ ] Configurar todas as API keys (Zapi, Claude)
- [ ] Teste webhook localmente com `npm run test-webhook`
- [ ] Configurar domínio/URL
- [ ] Ativar HTTPS/SSL
- [ ] Configurar backups do MongoDB
- [ ] Testar upload de arquivos
- [ ] Verificar logs da aplicação
- [ ] Teste de carga com Artillery ou similar

### Segurança

```bash
# Atualizar dependências
npm audit fix
npm update

# Verificar vulnerabilidades
npm audit

# Usar node versão LTS
node --version  # Deve ser LTS
```

### Performance

```bash
# Instalar ferramentas de monitoramento
npm install pm2 pm2-auto-pull pm2-logrotate

pm2 install pm2-logrotate
pm2 logrotate -u root
```

---

## 📊 Monitoramento em Produção

### PM2 Plus (Recomendado)

```bash
# Fazer login
pm2 plus

# Conectar app
pm2 link seu-secret seu-public-key

# Ver dashboard em: https://app.pm2.io
```

### Logs

```bash
# Ver logs
pm2 logs zapi

# Salvar logs
pm2 logs zapi > zapi.log
```

### Reiniciar após erro

```bash
# Auto-restart se cair
pm2 start src/server.js --name zapi --max-memory-restart 300M
```

---

## 🔄 Atualizar em Produção

### Com Heroku

```bash
git add .
git commit -m "Nova versão"
git push heroku main
```

### Com Railway/Render

Automático ao fazer push no GitHub

### Com VPS

```bash
# SSH
ssh user@seu-ip

# Dentro do servidor
cd zapi
git pull origin main
npm install
pm2 restart zapi
```

---

## 🚨 Troubleshooting Deploy

### Erro: Module not found

```bash
# Reinstalar dependências
npm install
npm install --production
```

### Erro: Porta já em uso

```bash
# Mudar porta em .env
PORT=5000

# Ou liberar porta
lsof -i :3000
kill -9 <PID>
```

### Erro: MongoDB connection

```bash
# Verificar MONGODB_URI
echo $MONGODB_URI

# Testar conexão
mongosh "seu_mongodb_uri"
```

### Erro: Webhook não funciona

```
1. Verificar URL no painel Zapi (use https://)
2. Testar com curl:
curl -X POST https://seu-dominio.com/api/webhook/zapi \
  -H "Content-Type: application/json" \
  -d '{"messages":[...]}'
```

### Erro: OCR lento

```bash
# Aumentar memória em .env
NODE_OPTIONS=--max-old-space-size=2048
```

---

## 📈 Escalabilidade Futuro

### Load Balancing

```
┌─────────────┐
│   Nginx     │ (Port 80/443)
└─────┬───────┘
      │
  ┌───┴────┬────────┐
  ▼        ▼        ▼
Server1  Server2  Server3
Node.js  Node.js  Node.js
```

### Separar Banco de Dados

```
┌──────────┐
│ App Server│
├──────────┤
│ Node.js  │
└────┬─────┘
     │
     ▼
┌──────────────┐
│  MongoDB     │
│  Cluster     │
│ (Replicaset) │
└──────────────┘
```

### Cache Distribuído

```
App → Redis Cache → Database
```

---

## 💾 Backup

### MongoDB Atlas

```bash
# Atlas faz backup automático

# Para restaurar, use:
mongorestore --uri "mongodb+srv://..." --archive
```

### Backup manual

```bash
# Exportar dados
mongodump -uri "mongodb+srv://..." -o ./backup

# Importar dados
mongorestore -uri "mongodb+srv://..." ./backup
```

---

## 📞 Suporte Hosting

- **Heroku**: https://help.heroku.com
- **Railway**: https://docs.railway.app
- **Render**: https://render.com/docs
- **AWS**: https://aws.amazon.com/pt/support
- **DigitalOcean**: https://docs.digitalocean.com

---

## ✅ Deploy Concluído!

Se tudo funcionando:

1. ✅ Acesse sua aplicação: https://seu-dominio.com
2. ✅ Dashboard funcionando
3. ✅ Webhook recebendo mensagens
4. ✅ OCR processando comprovantes
5. ✅ WhatsApp respondendo com dados

**Parabéns! 🎉 Sua API ZAPI Comprovantes está em produção!**
