const express = require('express');
const router = express.Router();
const multer = require('multer');
const webhookController = require('../controllers/webhookController');

// Configurar multer para upload de arquivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: process.env.MAX_FILE_SIZE || 50000000 },
  fileFilter: (req, file, cb) => {
    const allowedExt = (process.env.ALLOWED_EXTENSIONS || 'pdf,png,jpg,jpeg').split(',');
    const ext = file.originalname.split('.').pop().toLowerCase();
    if (allowedExt.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de arquivo não permitido'));
    }
  }
});

// Webhook do Zapi
router.post('/zapi', webhookController.receiveWebhook);

// Upload manual de comprovante
router.post('/upload', upload.single('file'), webhookController.uploadComprovante);

// Listar webhooks recebidos
router.get('/logs', webhookController.getWebhookLogs);

module.exports = router;
