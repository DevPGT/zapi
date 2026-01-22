const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();
const connectDB = require('./config/database');
const webhookRoutes = require('./routes/webhook');
const dataRoutes = require('./routes/data');
const reportRoutes = require('./routes/report');

const app = express();

// Middleware de segurança
app.use(helmet());
app.use(cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // limite de 100 requisições por janela
});
app.use(limiter);

// Middleware de parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Servir arquivos estáticos
app.use(express.static('public'));

// Conectar ao banco de dados
connectDB();

// Rotas
app.use('/api/webhook', webhookRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/report', reportRoutes);

// Rota de health check
app.get('/health', (req, res) => {
  res.json({ status: 'API running', timestamp: new Date() });
});

// Tratamento de erros
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Erro interno do servidor',
    status: err.status || 500
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});

module.exports = app;
