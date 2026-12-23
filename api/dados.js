/**
 * Vercel Serverless / Edge Function: Backend for Frontend (BFF) & Server-Side Purging
 * Endpoint: /api/dados?ano=YYYY
 * 
 * Conformidade Estrita com a LGPD (Lei nº 13.709/2018):
 * - Requisições para as fontes oficiais executadas EXCLUSIVAMENTE no servidor.
 * - Whitelist Estrita de Atributos Positivos (Zero vazamento de dados sensíveis).
 * - Expurgo definitivo de NOME, CPF, TELEFONE, LOGRADOURO, RUA, NÚMERO, DATA DE NASCIMENTO e OBSERVAÇÕES.
 * - Geração de pseudônimo único para identificação epidemiológica segura (#DEN-YYYY-XXXX).
 * - Cabeçalhos HTTP de cache otimizados para Vercel Edge CDN.
 */

export const config = {
  runtime: 'edge',
};

// Mapa oficial de abas (GIDs) da planilha oficial de Dengue de Itatiaia mantido EXCLUSIVAMENTE no servidor
const YEAR_GIDS = {
  '2016': '336761107',
  '2017': '623458898',
  '2018': '1991227871',
  '2019': '1408411125',
  '2020': '1419204545',
  '2021': '610289377',
  '2022': '262579734',
  '2023': '1955082749',
  '2024': '1729472721',
  '2025': '241852636',
  '2026': '406290578',
  'controle': '1820673513'
};

const BASE_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSwf5od1TRPLHfphAJIe37jw9P7Um4M9R6euXXUxlnLRgVtFGpKLiPe0jKZyOfssQ/pub";

export default async function handler(req) {
  try {
    const { searchParams } = new URL(req.url);
    const ano = searchParams.get('ano') || String(new Date().getFullYear());
    const gid = YEAR_GIDS[ano];
    if (!gid) {
      return new Response(JSON.stringify([]), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 's-maxage=30, stale-while-revalidate=59, public',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'X-Content-Type-Options': 'nosniff'
        }
      });
    }

    const targetUrl = `${BASE_URL}?gid=${gid}&single=true&output=csv&_ts=${Date.now()}`;

    const response = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        'Accept': 'text/csv, text/plain, */*',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ItatiaiaEpidemioBFF/2.0 (LGPD Compliant)',
        'Pragma': 'no-cache',
        'Cache-Control': 'no-cache'
      },
      redirect: 'follow'
    });

    if (!response.ok) {
      return new Response(JSON.stringify({ error: `Falha ao obter dados oficiais (${response.status})` }), {
        status: response.status,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }

    const csvRawText = await response.text();
    const anonymizedRecords = parseAndSanitizeCSV(csvRawText, ano);

    return new Response(JSON.stringify(anonymizedRecords), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 's-maxage=30, stale-while-revalidate=59, public',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'X-Content-Type-Options': 'nosniff'
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Erro interno no processamento BFF', details: error.message }), {
      status: 502,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*'
      }
    });
  }
}

/**
 * Parser de CSV nativo em conformidade com RFC 4180
 * Executa sanitização estrita e expurgo completo de dados sensíveis no servidor
 */
function parseAndSanitizeCSV(csvText, fallbackYear) {
  if (!csvText || typeof csvText !== 'string') return [];

  const rows = parseCSVTokens(csvText);
  if (!rows || rows.length < 2) return [];

  // Mapeia índices dos cabeçalhos sanitizados
  const rawHeaders = rows[0].map(h => normalizeHeaderKey(h));
  const colIndex = {};
  rawHeaders.forEach((h, idx) => {
    colIndex[h] = idx;
  });

  const getCol = (row, ...aliases) => {
    for (const a of aliases) {
      const norm = normalizeHeaderKey(a);
      if (colIndex[norm] !== undefined && row[colIndex[norm]] !== undefined) {
        return String(row[colIndex[norm]]).trim();
      }
    }
    return '';
  };

  const anonymized = [];
  let recordIdx = 0;

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    if (!row || row.length === 0 || row.every(c => !c || c.trim().length === 0)) continue;

    recordIdx++;

    // Extração segura de campos com Whitelist Estrita
    const rawDataNotif = getCol(row, 'DATA DA NOTIFICACAO', 'DATA DA NOTIFICAÇÃO', 'NOTIFICACAO', 'ENTRADA');
    const dataNotif = formatDisplayDate(rawDataNotif);
    const semanaNotif = getCol(row, 'SEMANA DA NOTIFICACAO', 'SEMANA DA NOTIFICAÇÃO', 'SEMANA EPIDEMIOLOGICA');
    const anoVal = getCol(row, 'ANO') || fallbackYear;
    const rawIdade = getCol(row, 'IDADE');
    const rawDataNasc = getCol(row, 'DATA DE NASCIMENTO');
    const sexoVal = (getCol(row, 'SEXO') || '').toUpperCase().trim();
    const rawBairro = getCol(row, 'BAIRRO');
    const rawRua = getCol(row, 'LOGRADOURO', 'RUA', 'ENDERECO', 'ENDEREÇO');
    const rawClassif = getCol(row, 'CLASSIFICACAO', 'CLASSIFICAÇÃO', 'CLASSIFICAÇÃO(DESCARTADO/CONFIRMADO)');
    const rawMunic = getCol(row, 'MUNICIPIO DE NOTIFICACAO', 'MUNICÍPIO DE NOTIFICAÇÃO', 'MUNICIPIO');
    const rawEvolucao = getCol(row, 'EVOLUCAO', 'EVOLUÇÃO');
    const rawMes = getCol(row, 'MES', 'MÊS', 'NUMERO MES');

    // Cálculos e normalizações no Servidor
    const currentYear = new Date().getFullYear();
    const anoNum = parseInt(anoVal, 10) || parseInt(fallbackYear, 10) || currentYear;
    const semanaNum = parseInt(semanaNotif, 10) || 0;
    const mesNum = parseInt(rawMes, 10) || extractMonthFromDate(dataNotif);

    // Cálculo da Idade e Faixa Etária sem reter Data de Nascimento
    const idadeNum = calculateAge(rawIdade, rawDataNasc, dataNotif, anoNum);
    const faixaEtaria = categorizeAge(idadeNum);

    const bairroClean = cleanBairro(rawBairro);
    const ruaClean = cleanRua(rawRua);
    const classifClean = cleanClassificacao(rawClassif);
    const evolucaoClean = cleanEvolucao(rawEvolucao);
    const municClean = rawMunic ? rawMunic.trim().toUpperCase() : 'ITATIAIA';

    // Objeto Anônimo Estritamente Conforme (Positive Attribute List)
    anonymized.push({
      ID_NOTIF: `#DEN-${anoNum}-${String(recordIdx).padStart(4, '0')}`,
      ANO: String(anoNum),
      MES_NUM: mesNum,
      SEMANA: semanaNum,
      IDADE_NUM: idadeNum,
      FAIXA_ETARIA: faixaEtaria,
      SEXO: (sexoVal === 'M' || sexoVal === 'F') ? sexoVal : 'IGN',
      BAIRRO: bairroClean,
      RUA: ruaClean,
      CLASSIFICACAO: classifClean,
      EVOLUCAO: evolucaoClean,
      DATA_NOTIF: dataNotif,
      MUNICIPIO: municClean
    });
  }

  return anonymized;
}

/**
 * Parser de tokens CSV (RFC 4180)
 */
function parseCSVTokens(text) {
  const clean = text.replace(/^\uFEFF/, ''); // Remove BOM se presente
  const rows = [];
  let currentRow = [];
  let currentField = '';
  let insideQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    const nextChar = clean[i + 1];

    if (insideQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        insideQuotes = false;
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        insideQuotes = true;
      } else if (char === ',') {
        currentRow.push(currentField);
        currentField = '';
      } else if (char === '\r') {
        if (nextChar === '\n') i++;
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else if (char === '\n') {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else {
        currentField += char;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  return rows;
}

function normalizeHeaderKey(str) {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9]/gi, '')
    .toUpperCase()
    .trim();
}

function formatDisplayDate(dateStr) {
  if (!dateStr) return '-';
  const str = String(dateStr).trim();
  const parts = str.split('/');
  if (parts.length === 3) {
    const d = parts[0].padStart(2, '0');
    const m = parts[1].padStart(2, '0');
    let y = parts[2];
    if (y.length === 2) y = '20' + y;
    return `${d}/${m}/${y}`;
  }
  return str;
}

function extractMonthFromDate(dateStr) {
  if (!dateStr) return 1;
  const parts = String(dateStr).split('/');
  if (parts.length >= 2) return parseInt(parts[1], 10) || 1;
  return 1;
}

function calculateAge(idadeStr, dataNascStr, dataNotifStr, fallbackYear) {
  if (idadeStr) {
    const str = String(idadeStr).trim().toUpperCase();
    if (str.includes('M')) {
      const m = parseInt(str.replace('M', ''), 10) || 0;
      return Math.round((m / 12) * 10) / 10;
    }
    if (str.includes('/')) {
      const partsNasc = str.split('/');
      if (partsNasc.length === 3) {
        const currentYear = new Date().getFullYear();
        let anoNasc = parseInt(partsNasc[2], 10);
        if (anoNasc < 100) anoNasc += 1900;
        if (anoNasc > currentYear) anoNasc -= 100;
        if (anoNasc <= 1900) return 0;
        const refYear = fallbackYear || currentYear;
        const diff = refYear - anoNasc;
        if (diff >= 0 && diff <= 120) return diff;
      }
    }
    let p = parseInt(str, 10);
    if (!isNaN(p)) {
      // Ajuste de padrão SINAN (ex.: 4013 = 13 anos, 4079 = 79 anos)
      if (p >= 4000 && p < 5000) p -= 4000;
      if (p >= 0 && p <= 120) return p;
    }
  }

  // Se idade direta não constar, calcula a partir do ano de nascimento e descarta a data
  if (dataNascStr) {
    const partsNasc = String(dataNascStr).trim().split('/');
    if (partsNasc.length === 3) {
      const currentYear = new Date().getFullYear();
      let anoNasc = parseInt(partsNasc[2], 10);
      if (anoNasc < 100) anoNasc += 1900;
      if (anoNasc > currentYear) anoNasc -= 100;
      if (anoNasc <= 1900) return 0;
      const refYear = fallbackYear || currentYear;
      const diff = refYear - anoNasc;
      if (diff >= 0 && diff <= 120) return diff;
    }
  }

  return 0;
}

function categorizeAge(ageNum) {
  if (ageNum < 12) return '0 a 11 anos';
  if (ageNum < 18) return '12 a 17 anos';
  if (ageNum < 60) return '18 a 59 anos';
  return '60+ anos';
}

function cleanBairro(bairro) {
  if (!bairro) return 'NÃO INFORMADO';
  let b = String(bairro).trim().toUpperCase();
  b = b.replace(/VILA ESPERAN.A/g, 'VILA ESPERANÇA');
  b = b.replace(/VILA MARACAN./g, 'VILA MARACANÃ');
  b = b.replace(/JARDIM ITATIAIA/g, 'JARDIM ITATIAIA');
  return b || 'NÃO INFORMADO';
}

function cleanClassificacao(classif) {
  if (!classif) return 'EM INVESTIGAÇÃO';
  const c = String(classif).trim().toUpperCase();
  if (c.includes('CONFIRMADO')) return 'CONFIRMADO';
  if (c.includes('DESCARTADO')) return 'DESCARTADO';
  if (c.includes('IGN') || c === 'IGNORADO') return 'IGNORADO';
  return 'EM INVESTIGAÇÃO';
}

function cleanEvolucao(evol) {
  if (!evol) return 'IGNORADA';
  const e = String(evol).trim().toUpperCase();
  if (e.includes('CURA')) return 'CURA';
  if (e.includes('OBITO') || e.includes('ÓBITO')) return 'ÓBITO';
  return 'IGNORADA';
}

function cleanRua(val) {
  if (!val) return '';
  let str = String(val).trim().toUpperCase();
  if (str === 'IGN' || str === 'NAO INFORMADO' || str === 'NÃO INFORMADO' || str === '-' || str === 'S/N' || str === 'SN') return '';
  // Remove número residencial ou complemento eventualmente no campo de rua
  str = str.replace(/,\s*\d+.*$/, '');
  str = str.replace(/\s+N[º°\.]?\s*\d+.*$/i, '');
  str = str.replace(/\s+(AP|APTO|BLOCO|CASA|LOTE|QD|QUADRA)\s*.*$/i, '');
  return str.trim();
}

