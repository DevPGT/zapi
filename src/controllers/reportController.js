const ComprovanteData = require('../models/Comprovante');
const zapiService = require('../services/zapiService');

exports.generateJsonReport = async (req, res) => {
  try {
    const { phoneNumber } = req.params;

    const comprovantes = await ComprovanteData.find({
      phoneNumber,
      status: 'concluído'
    });

    const report = {
      usuario: phoneNumber,
      dataGerada: new Date(),
      totalComprovantes: comprovantes.length,
      comprovantes: comprovantes.map(c => ({
        id: c._id,
        fileName: c.fileName,
        fileType: c.fileType,
        processedAt: c.processedAt,
        dados: c.extractedData
      }))
    };

    res.json({ success: true, report });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.generateCsvReport = async (req, res) => {
  try {
    const { phoneNumber } = req.params;

    const comprovantes = await ComprovanteData.find({
      phoneNumber,
      status: 'concluído'
    });

    let csv = 'ID,Arquivo,Data Processamento,Valor,Data,Tipo,Banco,Conta,Descrição\n';

    comprovantes.forEach(c => {
      const data = c.extractedData || {};
      const row = [
        c._id,
        c.fileName || '',
        c.processedAt ? new Date(c.processedAt).toLocaleDateString('pt-BR') : '',
        data.valor || '',
        data.data ? new Date(data.data).toLocaleDateString('pt-BR') : '',
        data.tipo || '',
        data.banco || '',
        data.conta || '',
        `"${data.descricao || ''}"`
      ].join(',');
      csv += row + '\n';
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="relatorio_${phoneNumber}_${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.generatePdfReport = async (req, res) => {
  try {
    const { phoneNumber } = req.params;

    const comprovantes = await ComprovanteData.find({
      phoneNumber,
      status: 'concluído'
    });

    // Implementar geração de PDF (usar biblioteca como jsPDF ou pdfkit)
    const report = {
      usuario: phoneNumber,
      dataGerada: new Date(),
      comprovantes: comprovantes.map(c => ({
        valor: c.extractedData?.valor,
        data: c.extractedData?.data,
        tipo: c.extractedData?.tipo,
        banco: c.extractedData?.banco
      }))
    };

    // TODO: Implementar geração real de PDF
    res.json({ success: true, message: 'PDF generation coming soon', report });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.sendWhatsAppReport = async (req, res) => {
  try {
    const { phoneNumber } = req.params;
    const { format = 'resumo' } = req.body;

    const comprovantes = await ComprovanteData.find({
      phoneNumber,
      status: 'concluído'
    });

    let message = '';

    if (format === 'resumo') {
      let total = 0;
      comprovantes.forEach(c => {
        if (c.extractedData?.valor) {
          total += c.extractedData.valor;
        }
      });

      message = `📊 *Resumo de Comprovantes*\n\n`;
      message += `👤 *Usuário:* ${phoneNumber}\n`;
      message += `📄 *Total de Comprovantes:* ${comprovantes.length}\n`;
      message += `💰 *Valor Total:* R$ ${total.toFixed(2)}\n`;
      message += `📅 *Data do Relatório:* ${new Date().toLocaleDateString('pt-BR')}\n`;
    } else if (format === 'detalhado') {
      message = `📋 *Relatório Detalhado de Comprovantes*\n\n`;
      comprovantes.forEach((c, idx) => {
        const data = c.extractedData || {};
        message += `\n${idx + 1}. ${c.fileName || 'Sem nome'}\n`;
        message += `   💰 Valor: R$ ${data.valor?.toFixed(2) || 'N/A'}\n`;
        message += `   📅 Data: ${data.data ? new Date(data.data).toLocaleDateString('pt-BR') : 'N/A'}\n`;
        message += `   🏦 Banco: ${data.banco || 'N/A'}\n`;
      });
    }

    message += `\n\nPara mais detalhes, acesse a plataforma.`;

    // Enviar via WhatsApp
    await zapiService.sendMessage(phoneNumber, message);

    res.json({
      success: true,
      message: 'Relatório enviado via WhatsApp',
      comprovantesEnviados: comprovantes.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = exports;
