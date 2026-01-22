const express = require('express');
const router = express.Router();
const dataController = require('../controllers/dataController');

// Listar todos os comprovantes processados
router.get('/comprovantes', dataController.getComprovantes);

// Obter detalhes de um comprovante
router.get('/comprovantes/:id', dataController.getComprovanteDetail);

// Listar por usuário/phone
router.get('/usuario/:phoneNumber', dataController.getUsuarioComprovantes);

// Resumo financeiro
router.get('/resumo/:phoneNumber', dataController.getResumoDados);

// Deletar comprovante
router.delete('/comprovantes/:id', dataController.deleteComprovante);

module.exports = router;
