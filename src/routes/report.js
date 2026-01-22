const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');

// Gerar relatório em JSON
router.get('/json/:phoneNumber', reportController.generateJsonReport);

// Gerar relatório em CSV
router.get('/csv/:phoneNumber', reportController.generateCsvReport);

// Gerar relatório em PDF
router.get('/pdf/:phoneNumber', reportController.generatePdfReport);

// Enviar relatório via WhatsApp
router.post('/enviar-whatsapp/:phoneNumber', reportController.sendWhatsAppReport);

module.exports = router;
