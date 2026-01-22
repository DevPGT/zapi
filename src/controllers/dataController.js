const ComprovanteData = require('../models/Comprovante');

exports.getComprovantes = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const comprovantes = await ComprovanteData.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await ComprovanteData.countDocuments();

    res.json({
      success: true,
      data: comprovantes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getComprovanteDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const comprovante = await ComprovanteData.findById(id);

    if (!comprovante) {
      return res.status(404).json({ error: 'Comprovante não encontrado' });
    }

    res.json({ success: true, data: comprovante });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUsuarioComprovantes = async (req, res) => {
  try {
    const { phoneNumber } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const comprovantes = await ComprovanteData.find({ phoneNumber })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await ComprovanteData.countDocuments({ phoneNumber });

    res.json({
      success: true,
      phoneNumber,
      data: comprovantes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getResumoDados = async (req, res) => {
  try {
    const { phoneNumber } = req.params;

    const comprovantes = await ComprovanteData.find({
      phoneNumber,
      status: 'concluído'
    });

    const resumo = {
      totalComprovantes: comprovantes.length,
      totalValor: 0,
      porTipo: {},
      porBanco: {},
      dataRange: {
        primeira: null,
        ultima: null
      },
      detalhes: []
    };

    comprovantes.forEach(comp => {
      if (comp.extractedData?.valor) {
        resumo.totalValor += comp.extractedData.valor;
      }

      // Por tipo
      const tipo = comp.extractedData?.tipo || 'Indefinido';
      resumo.porTipo[tipo] = (resumo.porTipo[tipo] || 0) + (comp.extractedData?.valor || 0);

      // Por banco
      const banco = comp.extractedData?.banco || 'Desconhecido';
      resumo.porBanco[banco] = (resumo.porBanco[banco] || 0) + (comp.extractedData?.valor || 0);

      // Range de datas
      if (comp.extractedData?.data) {
        const date = new Date(comp.extractedData.data);
        if (!resumo.dataRange.primeira || date < new Date(resumo.dataRange.primeira)) {
          resumo.dataRange.primeira = comp.extractedData.data;
        }
        if (!resumo.dataRange.ultima || date > new Date(resumo.dataRange.ultima)) {
          resumo.dataRange.ultima = comp.extractedData.data;
        }
      }

      // Detalhes
      resumo.detalhes.push({
        id: comp._id,
        valor: comp.extractedData?.valor,
        data: comp.extractedData?.data,
        tipo: comp.extractedData?.tipo,
        banco: comp.extractedData?.banco,
        descricao: comp.extractedData?.descricao
      });
    });

    res.json({
      success: true,
      phoneNumber,
      resumo
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteComprovante = async (req, res) => {
  try {
    const { id } = req.params;
    const comprovante = await ComprovanteData.findByIdAndDelete(id);

    if (!comprovante) {
      return res.status(404).json({ error: 'Comprovante não encontrado' });
    }

    res.json({ success: true, message: 'Comprovante deletado com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = exports;
