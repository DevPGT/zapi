const Tesseract = require('tesseract.js');
const pdfParse = require('pdf-parse');
const sharp = require('sharp');

/**
 * Serviço de OCR e extração de dados de comprovantes
 * Utiliza Tesseract.js para OCR e Claude API para análise de dados estruturados
 */

/**
 * Extrair dados de arquivo (imagem ou PDF)
 * @param {Buffer} fileBuffer - Conteúdo do arquivo
 * @param {string} mediaType - Tipo de mídia ('image' ou 'document')
 */
exports.extractFromFile = async (fileBuffer, mediaType) => {
  try {
    let extractedText = '';

    if (mediaType === 'image') {
      extractedText = await extractFromImage(fileBuffer);
    } else if (mediaType === 'document') {
      extractedText = await extractFromPDF(fileBuffer);
    }

    // Analisar texto com Claude para extrair dados estruturados
    const structuredData = await parseExtractedText(extractedText);

    return {
      ...structuredData,
      rawText: extractedText
    };
  } catch (error) {
    console.error('Erro ao extrair dados:', error);
    throw new Error(`Falha na extração: ${error.message}`);
  }
};

/**
 * Extrair texto de imagem usando OCR
 */
const extractFromImage = async (imageBuffer) => {
  try {
    console.log('🖼️ Processando imagem com OCR...');

    // Otimizar imagem para melhor OCR
    const optimizedBuffer = await sharp(imageBuffer)
      .greyscale()
      .normalize()
      .toBuffer();

    const { data: { text } } = await Tesseract.recognize(
      optimizedBuffer,
      'por'
    );

    console.log('✅ OCR concluído');
    return text;
  } catch (error) {
    throw new Error(`Erro no OCR da imagem: ${error.message}`);
  }
};

/**
 * Extrair texto de PDF
 */
const extractFromPDF = async (pdfBuffer) => {
  try {
    console.log('📄 Processando PDF...');

    const data = await pdfParse(pdfBuffer);
    let fullText = '';

    // Extrair texto de todas as páginas
    if (data.text) {
      fullText = data.text;
    }

    // Se pdf-parse não extrair bem, tentar com OCR em cada página
    if (!fullText || fullText.trim().length === 0) {
      console.log('⚠️ PDF sem texto legível, tentando OCR...');
      // Converteria PDF para imagens e faria OCR, mas isso requer bibliotecas adicionais
      throw new Error('PDF não contém texto legível e OCR não está configurado');
    }

    console.log('✅ Extração de PDF concluída');
    return fullText;
  } catch (error) {
    throw new Error(`Erro ao processar PDF: ${error.message}`);
  }
};

/**
 * Analisar texto extraído e estruturar dados
 * Utiliza regex e heurísticas para encontrar padrões de comprovantes
 */
const parseExtractedText = async (text) => {
  try {
    console.log('🔍 Analisando texto extraído...');

    // Se tiver API Key do Claude, usar para análise inteligente
    if (process.env.CLAUDE_API_KEY) {
      return await analyzeWithClaude(text);
    } else {
      // Usar análise com regex como fallback
      return analyzeWithRegex(text);
    }
  } catch (error) {
    console.error('Erro na análise:', error);
    throw error;
  }
};

/**
 * Analisar usando Claude API (mais preciso)
 */
const analyzeWithClaude = async (text) => {
  try {
    const Anthropic = require('@anthropic-ai/sdk');
    const client = new Anthropic.default({
      apiKey: process.env.CLAUDE_API_KEY
    });

    const prompt = `Analise este texto de comprovante bancário ou de transação e extraia as informações em JSON:

${text}

Retorne um JSON com os seguintes campos (deixe null se não encontrado):
{
  "valor": número,
  "data": "YYYY-MM-DD",
  "descricao": "string",
  "tipo": "deposito|saque|transferencia|pagamento|outro",
  "conta": "string",
  "banco": "string",
  "comprovante_id": "string"
}

Responda apenas com o JSON válido.`;

    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    const jsonStr = message.content[0].text;
    const parsed = JSON.parse(jsonStr);

    // Converter data para objeto Date se necessário
    if (parsed.data && typeof parsed.data === 'string') {
      parsed.data = new Date(parsed.data);
    }

    return parsed;
  } catch (error) {
    console.error('Erro ao usar Claude:', error);
    // Fallback para regex
    return analyzeWithRegex(text);
  }
};

/**
 * Analisar com regex como fallback
 */
const analyzeWithRegex = (text) => {
  const data = {
    valor: null,
    data: null,
    descricao: null,
    tipo: null,
    conta: null,
    banco: null,
    comprovante_id: null
  };

  // Buscar valor (padrões como "R$ 1.234,56" ou "R$ 1234.56")
  const valorMatch = text.match(/R\$\s*[\d.,]+/i) || 
                     text.match(/\d+[.,]\d{2}/);
  if (valorMatch) {
    const valorStr = valorMatch[0].replace('R$', '').replace('.', '').replace(',', '.');
    data.valor = parseFloat(valorStr);
  }

  // Buscar data (padrões como "01/01/2024" ou "01-01-2024")
  const dataMatch = text.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dataMatch) {
    const [, dia, mes, ano] = dataMatch;
    data.data = new Date(parseInt(ano), parseInt(mes) - 1, parseInt(dia));
  }

  // Buscar banco
  const bancos = ['bradesco', 'itau', 'bb', 'banco do brasil', 'caixa', 'santander', 'nubank'];
  for (const banco of bancos) {
    if (text.toLowerCase().includes(banco)) {
      data.banco = banco.charAt(0).toUpperCase() + banco.slice(1);
      break;
    }
  }

  // Buscar tipo de transação
  const tipos = {
    'deposito': ['deposito', 'depósito', 'creditado'],
    'saque': ['saque', 'sacado'],
    'transferencia': ['transferencia', 'transferência', 'enviado', 'enviada'],
    'pagamento': ['pagamento', 'pagto', 'pago']
  };

  for (const [tipo, palavras] of Object.entries(tipos)) {
    if (palavras.some(p => text.toLowerCase().includes(p))) {
      data.tipo = tipo;
      break;
    }
  }

  // Extrair descrição (primeiras 100 caracteres relevantes)
  const linhas = text.split('\n').filter(l => l.trim().length > 10);
  if (linhas.length > 0) {
    data.descricao = linhas[0].substring(0, 150);
  }

  // Buscar número de comprovante (padrões variados)
  const compMatch = text.match(/(?:comprovante|protocolo|ref)\s*:?\s*([A-Z0-9]+)/i);
  if (compMatch) {
    data.comprovante_id = compMatch[1];
  }

  return data;
};

module.exports = exports;
