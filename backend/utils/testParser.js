const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const AdmZip = require('adm-zip');
const mammoth = require('mammoth');
const { PDFParse } = require('pdf-parse');
const Tesseract = require('tesseract.js');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const TESSDATA_DIR = path.join(__dirname, 'tessdata');
const MAX_DOWNLOAD_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_ZIP_ENTRIES = 50;
const MAX_ZIP_UNCOMPRESSED_BYTES = 30 * 1024 * 1024; // 30 MB

const MIME_TO_EXT = {
  'application/zip': '.zip',
  'application/x-zip-compressed': '.zip',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'text/plain': '.txt',
  'text/markdown': '.md',
  'text/csv': '.csv',
  'application/json': '.json',
};

const SUPPORTED_EXTENSIONS = new Set([
  '.txt',
  '.md',
  '.csv',
  '.json',
  '.docx',
  '.pdf',
  '.zip',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
]);

// Map option letter (Latin or Cyrillic) to 0-based index
const OPTION_LETTER_INDEX = {
  A: 0,
  B: 1,
  C: 2,
  D: 3,
  E: 4,
  F: 5,
  a: 0,
  b: 1,
  c: 2,
  d: 3,
  e: 4,
  f: 5,
  '\u0410': 0, // А
  '\u0430': 0, // а
  '\u0411': 1, // Б
  '\u0431': 1, // б
  '\u0412': 2, // В
  '\u0432': 2, // в
  '\u0413': 3, // Г
  '\u0433': 3, // г
  '\u0414': 4, // Д
  '\u0434': 4, // д
  '\u0415': 5, // Е
  '\u0435': 5, // е
};

const isPrivateOrBlockedHost = (hostname) => {
  const host = String(hostname || '').toLowerCase();
  if (!host) return true;
  if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '0.0.0.0') {
    return true;
  }
  if (net.isIPv4(host)) {
    const parts = host.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  }
  if (host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80:')) {
    return true;
  }
  return false;
};

/**
 * Converts common cloud-sharing URLs (Google Drive, Dropbox, GitHub) into direct download links.
 */
const normalizeShareUrl = (rawUrl) => {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) throw new Error('Fayl linkini kiriting');

  if (trimmed.startsWith('/uploads/')) {
    return { type: 'local-upload', pathname: trimmed };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Link formati noto‘g‘ri (masalan: https://... bo‘lishi kerak)');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Faqat http:// yoki https:// linklar qo‘llab-quvvatlanadi');
  }

  // If teacher pasted local platform upload URL (e.g. http://localhost:5173/uploads/xyz.png)
  if (
    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') &&
    parsed.pathname.startsWith('/uploads/')
  ) {
    return { type: 'local-upload', pathname: parsed.pathname };
  }

  if (isPrivateOrBlockedHost(parsed.hostname)) {
    throw new Error('Mahalliy yoki ichki tarmoq manzillariga so‘rov yuborish taqiqlangan');
  }

  // Google Drive: /file/d/<ID>/view or ?id=<ID>
  if (parsed.hostname.includes('drive.google.com')) {
    const fileMatch = parsed.pathname.match(/\/file\/d\/([^/]+)/);
    const fileId = fileMatch?.[1] || parsed.searchParams.get('id');
    if (fileId) {
      return {
        type: 'remote',
        url: `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`,
      };
    }
  }

  // Dropbox: dl=0 -> dl=1
  if (parsed.hostname.includes('dropbox.com')) {
    parsed.searchParams.set('dl', '1');
    return { type: 'remote', url: parsed.toString() };
  }

  // GitHub blob -> raw.githubusercontent.com
  if (parsed.hostname === 'github.com' && parsed.pathname.includes('/blob/')) {
    const parts = parsed.pathname.split('/blob/');
    if (parts.length === 2) {
      const repoPath = parts[0].replace(/^\/+/, '');
      const rest = parts[1];
      return {
        type: 'remote',
        url: `https://raw.githubusercontent.com/${repoPath}/${rest}`,
      };
    }
  }

  return { type: 'remote', url: parsed.toString() };
};

const extractFilenameFromDisposition = (headerValue) => {
  if (!headerValue) return '';
  const utfMatch = headerValue.match(/filename\*=UTF-8''([^;]+)/i);
  if (utfMatch?.[1]) {
    try {
      return decodeURIComponent(utfMatch[1].trim());
    } catch {
      return utfMatch[1].trim();
    }
  }
  const plainMatch = headerValue.match(/filename="?([^";]+)"?/i);
  return plainMatch?.[1]?.trim() || '';
};

const inferExtension = (filename, mimetype, urlStr = '') => {
  const fromName = path.extname(String(filename || '')).toLowerCase();
  if (SUPPORTED_EXTENSIONS.has(fromName)) return fromName;

  if (urlStr) {
    try {
      const u = new URL(urlStr);
      const fromUrl = path.extname(u.pathname).toLowerCase();
      if (SUPPORTED_EXTENSIONS.has(fromUrl)) return fromUrl;
    } catch {
      // ignore invalid url
    }
  }

  const cleanMime = String(mimetype || '').split(';')[0].trim().toLowerCase();
  if (MIME_TO_EXT[cleanMime]) return MIME_TO_EXT[cleanMime];

  return fromName || '';
};

const detectExtensionFromMagicBytes = (buffer) => {
  if (!buffer || buffer.length < 4) return '';
  if (buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04) {
    return '.zip';
  }
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return '.png';
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return '.jpg';
  }
  if (buffer.subarray(0, 4).toString('ascii') === '%PDF') {
    return '.pdf';
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  return '';
};

/**
 * Downloads a remote file or reads a local /uploads/ file into a Buffer.
 */
const fetchFileFromUrl = async (rawUrl) => {
  const target = normalizeShareUrl(rawUrl);

  if (target.type === 'local-upload') {
    const safeName = path.basename(target.pathname);
    const fullPath = path.resolve(UPLOADS_DIR, safeName);
    if (!fullPath.startsWith(path.resolve(UPLOADS_DIR))) {
      throw new Error('Noto‘g‘ri fayl yo‘li');
    }
    if (!fs.existsSync(fullPath)) {
      throw new Error('Ko‘rsatilgan fayl serverda topilmadi');
    }
    const buffer = await fs.promises.readFile(fullPath);
    return { buffer, filename: safeName, mimetype: '' };
  }

  let response;
  try {
    response = await fetch(target.url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
      headers: {
        'User-Agent': 'MyDreamHomework-TestImporter/1.0',
      },
    });
  } catch (err) {
    throw new Error(`Linkdan faylni yuklab bo‘lmadi: ${err.message}`);
  }

  if (!response.ok) {
    throw new Error(`Link javob bermadi (HTTP ${response.status})`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.toLowerCase().includes('text/html')) {
    throw new Error(
      'Link fayl o‘rniga veb-sahifa qaytardi. Fayl ochiq (public) va to‘g‘ridan-to‘g‘ri yuklanadigan link ekanini tekshiring.'
    );
  }

  const contentLength = Number(response.headers.get('content-length') || 0);
  if (contentLength > MAX_DOWNLOAD_BYTES) {
    throw new Error('Fayl hajmi 15 MB dan oshmasligi kerak');
  }

  const arrayBuf = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuf);
  if (buffer.length > MAX_DOWNLOAD_BYTES) {
    throw new Error('Fayl hajmi 15 MB dan oshmasligi kerak');
  }
  if (buffer.length === 0) {
    throw new Error('Yuklangan fayl bo‘sh');
  }

  const dispositionName = extractFilenameFromDisposition(response.headers.get('content-disposition'));
  let urlFilename = '';
  try {
    urlFilename = path.basename(new URL(response.url || target.url).pathname);
  } catch {
    urlFilename = '';
  }

  const filename = dispositionName || urlFilename || 'imported-test';
  return { buffer, filename, mimetype: contentType };
};

const runOcrOnImageBuffer = async (buffer) => {
  if (!fs.existsSync(TESSDATA_DIR)) {
    fs.mkdirSync(TESSDATA_DIR, { recursive: true });
  }
  const worker = await Tesseract.createWorker('eng', 1, {
    cachePath: TESSDATA_DIR,
    logger: () => {},
  });
  try {
    const {
      data: { text },
    } = await worker.recognize(buffer);
    return text || '';
  } finally {
    await worker.terminate();
  }
};

const normalizeCorrectIndex = (raw, options) => {
  if (typeof raw === 'number' && Number.isInteger(raw)) {
    if (raw >= 0 && raw < options.length) return { index: raw, detected: true };
    if (raw >= 1 && raw <= options.length) return { index: raw - 1, detected: true };
  }
  const str = String(raw ?? '').trim();
  if (!str) return { index: 0, detected: false };

  if (str.length === 1 && OPTION_LETTER_INDEX[str] !== undefined) {
    const idx = OPTION_LETTER_INDEX[str];
    if (idx < options.length) return { index: idx, detected: true };
  }
  if (/^\d+$/.test(str)) {
    const n = Number(str);
    if (n >= 1 && n <= options.length) return { index: n - 1, detected: true };
    if (n >= 0 && n < options.length) return { index: n, detected: true };
  }
  const matchedIdx = options.findIndex((o) => o.toLowerCase() === str.toLowerCase());
  if (matchedIdx !== -1) return { index: matchedIdx, detected: true };

  return { index: 0, detected: false };
};

const parseJsonQuestions = (rawText) => {
  const parsed = JSON.parse(rawText);
  const list = Array.isArray(parsed) ? parsed : parsed?.questions;
  if (!Array.isArray(list)) {
    throw new Error('JSON faylda savollar massivi topilmadi');
  }

  const questions = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const questionText = String(
      item.questionText ?? item.question ?? item.text ?? item.savol ?? ''
    ).trim();
    const rawOptions = item.options ?? item.variants ?? item.choices ?? item.answers;
    if (!questionText || !Array.isArray(rawOptions)) continue;

    const options = rawOptions
      .map((o) => (typeof o === 'object' && o !== null ? o.text ?? o.label ?? '' : o))
      .map((o) => String(o).trim())
      .filter(Boolean)
      .slice(0, 6);

    if (options.length < 2) continue;

    const rawAnswer =
      item.correctOptionIndex ?? item.correctIndex ?? item.correct ?? item.answer ?? item.javob;
    const { index, detected } = normalizeCorrectIndex(rawAnswer, options);
    const points = Math.max(1, Number(item.points ?? item.ball ?? 10) || 10);

    questions.push({
      questionText,
      options,
      correctOptionIndex: index,
      points,
      answerDetected: detected,
    });
  }

  return {
    titleSuggestion: typeof parsed?.title === 'string' ? parsed.title.trim() : '',
    questions,
  };
};

const splitCsvRow = (line, delimiter) => {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
};

const parseCsvQuestions = (rawText) => {
  const lines = String(rawText || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (!lines.length) return [];

  const first = lines[0];
  const delimiter = first.includes(';') ? ';' : first.includes('\t') ? '\t' : ',';
  const questions = [];

  for (let i = 0; i < lines.length; i += 1) {
    const cells = splitCsvRow(lines[i], delimiter);
    if (cells.length < 3) continue;

    // Skip header row
    if (i === 0 && /savol|question/i.test(cells[0])) continue;

    const questionText = cells[0];
    if (!questionText) continue;

    // Detect if last cell is points (number >= 1) and preceding is answer
    let endIdx = cells.length;
    let points = 10;
    let rawAnswer = '';

    const lastCell = cells[cells.length - 1];
    const prevCell = cells[cells.length - 2];

    if (
      cells.length >= 5 &&
      /^\d+$/.test(lastCell) &&
      Number(lastCell) >= 1 &&
      (OPTION_LETTER_INDEX[prevCell] !== undefined || /^[1-6]$/.test(prevCell))
    ) {
      points = Number(lastCell);
      rawAnswer = prevCell;
      endIdx = cells.length - 2;
    } else if (cells.length >= 4 && OPTION_LETTER_INDEX[lastCell] !== undefined) {
      rawAnswer = lastCell;
      endIdx = cells.length - 1;
    }

    const options = cells.slice(1, endIdx).filter(Boolean).slice(0, 6);
    if (options.length < 2) continue;

    const { index, detected } = normalizeCorrectIndex(rawAnswer, options);
    questions.push({
      questionText,
      options,
      correctOptionIndex: index,
      points,
      answerDetected: detected,
    });
  }

  return questions;
};

/**
 * Splits lines that contain multiple inline options like "A) 10  B) 20  C) 30  D) 40".
 */
const expandInlineOptions = (rawLines) => {
  const expanded = [];
  const inlineSplitRegex = /\s+(?=(?:[*+\[\]\u2713✓]*\s*)?[A-Fa-f\u0410-\u0415\u0430-\u0435][.)]\s+)/g;

  for (const line of rawLines) {
    const matches = line.match(
      /(?:^|\s)(?:[*+\[\]\u2713✓]*\s*)?[A-Fa-f\u0410-\u0415\u0430-\u0435][.)]\s+/g
    );
    if (matches && matches.length >= 2) {
      const parts = line.split(inlineSplitRegex).map((p) => p.trim()).filter(Boolean);
      expanded.push(...parts);
    } else {
      expanded.push(line);
    }
  }
  return expanded;
};

/**
 * Parses bottom-of-file answer key lines such as "1-A, 2-B, 3-C" or "1. A  2. B".
 */
const extractAnswerKeyMap = (lines) => {
  const answerMap = new Map();
  const remainingLines = [];
  let inKeySection = false;
  const looksLikeOptionLine = /^(?:[*+\u2713✓]|\[[xX✓]\])?\s*\(?[A-Fa-f\u0410-\u0415\u0430-\u0435]\)?[.):\]]\s+/;

  for (const line of lines) {
    if (/^(?:javoblar|kalitlar|kalit|answers|answer\s*key|ответы)\s*:?\s*$/i.test(line)) {
      inKeySection = true;
      continue;
    }

    if (looksLikeOptionLine.test(line)) {
      inKeySection = false;
      remainingLines.push(line);
      continue;
    }

    const pairMatches = [
      ...line.matchAll(
        /(?:^|[\s,;])(\d{1,3})\s*[-.:]\s*([A-Fa-f\u0410-\u0415\u0430-\u0435])(?=$|[\s,;.)])/g
      ),
    ];
    const compactMatches = inKeySection
      ? [...line.matchAll(/(?:^|[\s,;])(\d{1,3})\s*([A-Fa-f\u0410-\u0415\u0430-\u0435])(?=$|[\s,;.)])/g)]
      : [];
    const allMatches = pairMatches.length >= compactMatches.length ? pairMatches : compactMatches;

    const isMostlyAnswerKey =
      allMatches.length >= 2 ||
      (inKeySection && allMatches.length >= 1) ||
      (/^(?:javoblar|kalitlar|answers|ответы)\s*:/i.test(line) && allMatches.length >= 1);

    if (isMostlyAnswerKey) {
      for (const m of allMatches) {
        const qNum = Number(m[1]);
        const letter = m[2];
        if (OPTION_LETTER_INDEX[letter] !== undefined) {
          answerMap.set(qNum, OPTION_LETTER_INDEX[letter]);
        }
      }
      continue;
    }

    inKeySection = false;
    remainingLines.push(line);
  }

  return { answerMap, remainingLines };
};

/**
 * Parses plain text (from TXT, DOCX, PDF, or OCR'd PNG/JPG) into structured quiz questions.
 */
const parseQuestionsFromText = (rawText) => {
  const normalizedLines = String(rawText || '')
    .replace(/\r\n/g, '\n')
    .replace(/\u00a0/g, ' ')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => {
      if (!l) return false;
      if (/^--\s*\d+\s+of\s+\d+\s*--$/i.test(l)) return false;
      if (/^Page\s+\d+$/i.test(l)) return false;
      if (/^Name:\s*_+.*Date:/i.test(l)) return false;
      return true;
    });

  const { answerMap, remainingLines } = extractAnswerKeyMap(normalizedLines);
  const lines = expandInlineOptions(remainingLines);

  const choiceQuestions = [];
  const openQuestions = [];
  let current = null;

  const flushCurrent = () => {
    if (!current || !current.questionText) {
      current = null;
      return;
    }

    if (current.options.length >= 2) {
      let correctIdx = current.correctOptionIndex;
      let detected = current.answerDetected;

      if (!detected && current.number !== null && answerMap.has(current.number)) {
        const mapped = answerMap.get(current.number);
        if (mapped < current.options.length) {
          correctIdx = mapped;
          detected = true;
        }
      }

      if (correctIdx < 0 || correctIdx >= current.options.length) {
        correctIdx = 0;
        detected = false;
      }

      choiceQuestions.push({
        questionText: current.questionText,
        questionType: 'choice',
        options: current.options.slice(0, 6),
        correctOptionIndex: correctIdx,
        correctText: '',
        points: current.points || 10,
        answerDetected: detected,
      });
    } else if (current.isNumbered && current.questionText.length >= 5) {
      openQuestions.push({
        questionText: current.questionText,
        questionType: 'text',
        options: [],
        correctOptionIndex: 0,
        correctText: current.correctText || '',
        points: current.points || 10,
        answerDetected: Boolean(current.correctText),
      });
    }
    current = null;
  };

  const questionStartRegex = /^(?:(?:savol|question|№|#)\s*)?(\d{1,3})\s*(?:-?\s*savol)?\s*[.):-]\s*(.+)$/i;
  const optionRegex = /^([*+\u2713✓]|\[[xX✓]\])?\s*\(?([A-Fa-f\u0410-\u0415\u0430-\u0435])\)?[.):\]]\s*(.+)$/;
  const answerLineRegex = /^(?:javob|to['‘’`]?g['‘’`]?ri\s*javob|answer|ans|kalit|correct|ответ)\s*[:=-]\s*(.+)$/i;
  const pointsLineRegex = /^(?:ball|points?|score)\s*[:=-]\s*(\d+)/i;

  for (const line of lines) {
    // 1. Standalone answer line for current question
    const ansMatch = line.match(answerLineRegex);
    if (ansMatch && current) {
      if (current.options.length >= 2) {
        const { index, detected } = normalizeCorrectIndex(ansMatch[1], current.options);
        if (detected) {
          current.correctOptionIndex = index;
          current.answerDetected = true;
        }
      } else {
        current.correctText = ansMatch[1].trim();
        current.answerDetected = true;
      }
      continue;
    }

    // 2. Standalone points line
    const ptsMatch = line.match(pointsLineRegex);
    if (ptsMatch && current) {
      current.points = Math.max(1, Number(ptsMatch[1]) || 10);
      continue;
    }

    // 3. Option line (e.g., "A) ...", "*B) ...", "А. ...")
    const optMatch = line.match(optionRegex);
    if (optMatch && current) {
      const prefixMark = Boolean(optMatch[1]);
      let optText = optMatch[3].trim();
      const suffixMark = /\((?:to['‘’`]?g['‘’`]?ri|correct|true)\)|[*✓]$/i.test(optText);
      if (suffixMark) {
        optText = optText.replace(/\((?:to['‘’`]?g['‘’`]?ri|correct|true)\)|[*✓]$/i, '').trim();
      }

      if (optText && current.options.length < 6) {
        const optionIdx = current.options.length;
        current.options.push(optText);
        if (prefixMark || suffixMark) {
          current.correctOptionIndex = optionIdx;
          current.answerDetected = true;
        }
      }
      continue;
    }

    // 4. Numbered question start
    const qMatch = line.match(questionStartRegex);
    if (qMatch) {
      flushCurrent();
      let qText = qMatch[2].trim();
      let pts = 10;
      const inlinePts = qText.match(/[[(](\d+)\s*(?:ball|pts?|points?)[\])]/i);
      if (inlinePts) {
        pts = Math.max(1, Number(inlinePts[1]) || 10);
        qText = qText.replace(inlinePts[0], '').trim();
      }
      current = {
        isNumbered: true,
        number: Number(qMatch[1]),
        questionText: qText,
        options: [],
        correctOptionIndex: 0,
        correctText: '',
        points: pts,
        answerDetected: false,
      };
      continue;
    }

    // Ignore section headers like "Part B: Percent Change" when building open-ended questions
    if (/^Part\s+[A-Z]\b/i.test(line)) {
      flushCurrent();
      continue;
    }

    // 5. Continuation line or unnumbered question ending with '?'
    if (current) {
      if (current.options.length === 0) {
        current.questionText = `${current.questionText} ${line}`.trim();
      } else if (line.endsWith('?') || line.endsWith(':')) {
        flushCurrent();
        current = {
          isNumbered: false,
          number: choiceQuestions.length + openQuestions.length + 1,
          questionText: line,
          options: [],
          correctOptionIndex: 0,
          correctText: '',
          points: 10,
          answerDetected: false,
        };
      }
    } else if (line.length > 5 && line.endsWith('?')) {
      current = {
        isNumbered: false,
        number: choiceQuestions.length + openQuestions.length + 1,
        questionText: line,
        options: [],
        correctOptionIndex: 0,
        correctText: '',
        points: 10,
        answerDetected: false,
      };
    }
  }

  flushCurrent();
  return choiceQuestions.length > 0 ? choiceQuestions : openQuestions;
};

/**
 * Extracts questions from a single file buffer based on its extension/magic bytes.
 */
const parseBufferIntoQuestions = async (buffer, filename = '', mimetype = '') => {
  let ext = inferExtension(filename, mimetype);
  if (!ext || !SUPPORTED_EXTENSIONS.has(ext)) {
    ext = detectExtensionFromMagicBytes(buffer) || ext;
  }

  if (!SUPPORTED_EXTENSIONS.has(ext)) {
    throw new Error(
      `Qo‘llab-quvvatlanmaydigan fayl formati (${ext || 'noma’lum'}). ZIP, PNG/JPG, PDF, DOCX, TXT, CSV yoki JSON yuboring.`
    );
  }

  if (ext === '.json') {
    const { titleSuggestion, questions } = parseJsonQuestions(buffer.toString('utf-8'));
    return { titleSuggestion, questions, extractedEntries: [filename || 'json'] };
  }

  if (ext === '.csv') {
    const questions = parseCsvQuestions(buffer.toString('utf-8'));
    return { titleSuggestion: '', questions, extractedEntries: [filename || 'csv'] };
  }

  if (ext === '.txt' || ext === '.md') {
    const questions = parseQuestionsFromText(buffer.toString('utf-8'));
    return { titleSuggestion: '', questions, extractedEntries: [filename || 'txt'] };
  }

  if (ext === '.docx') {
    const result = await mammoth.extractRawText({ buffer });
    const questions = parseQuestionsFromText(result.value || '');
    return { titleSuggestion: '', questions, extractedEntries: [filename || 'docx'] };
  }

  if (ext === '.pdf') {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      let questions = parseQuestionsFromText(result.text || '');

      // Fallback for scanned / image-only PDFs: render pages and run OCR
      if (questions.length === 0) {
        try {
          const totalPages = Math.min(result.total || 5, 10);
          const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1);
          const shots = await parser.getScreenshot({ partial: pageNums, scale: 1.5 });
          const ocrTexts = [];
          for (const page of shots?.pages || []) {
            if (page?.data) {
              const pageText = await runOcrOnImageBuffer(Buffer.from(page.data));
              if (pageText) ocrTexts.push(pageText);
            }
          }
          if (ocrTexts.length > 0) {
            questions = parseQuestionsFromText(ocrTexts.join('\n'));
          }
        } catch {
          // Ignore screenshot/OCR fallback errors and return whatever text parsing found
        }
      }

      return { titleSuggestion: '', questions, extractedEntries: [filename || 'pdf'] };
    } finally {
      await parser.destroy();
    }
  }

  if (ext === '.png' || ext === '.jpg' || ext === '.jpeg' || ext === '.webp') {
    const text = await runOcrOnImageBuffer(buffer);
    const questions = parseQuestionsFromText(text);
    return { titleSuggestion: '', questions, extractedEntries: [filename || ext] };
  }

  // .zip archive: extract supported files inside and merge all parsed questions
  const zip = new AdmZip(buffer);
  const entries = zip
    .getEntries()
    .filter((e) => !e.isDirectory && !e.entryName.includes('__MACOSX') && !path.basename(e.entryName).startsWith('.'))
    .sort((a, b) => a.entryName.localeCompare(b.entryName, undefined, { numeric: true }));

  if (entries.length === 0) {
    throw new Error('ZIP arxiv ichida hech qanday fayl topilmadi');
  }
  if (entries.length > MAX_ZIP_ENTRIES) {
    throw new Error(`ZIP arxivda juda ko‘p fayl bor (maksimal ${MAX_ZIP_ENTRIES} ta)`);
  }

  let totalUncompressed = 0;
  for (const entry of entries) {
    totalUncompressed += entry.header?.size || 0;
    if (totalUncompressed > MAX_ZIP_UNCOMPRESSED_BYTES) {
      throw new Error('ZIP arxiv ichidagi fayllar hajmi juda katta (maksimal 30 MB)');
    }
  }

  const allQuestions = [];
  const extractedEntries = [];
  let titleSuggestion = '';

  for (const entry of entries) {
    const entryExt = path.extname(entry.entryName).toLowerCase();
    if (!SUPPORTED_EXTENSIONS.has(entryExt) || entryExt === '.zip') continue;

    const entryBuffer = entry.getData();
    const parsed = await parseBufferIntoQuestions(entryBuffer, entry.entryName, '');
    if (!titleSuggestion && parsed.titleSuggestion) {
      titleSuggestion = parsed.titleSuggestion;
    }
    if (parsed.questions.length > 0) {
      allQuestions.push(...parsed.questions);
      extractedEntries.push(entry.entryName);
    }
  }

  return { titleSuggestion, questions: allQuestions, extractedEntries };
};

/**
 * Parses a test from either an uploaded file (disk path) or a file link (URL).
 */
const parseTestSource = async ({ filePath, originalName, mimetype, fileUrl }) => {
  let buffer;
  let filename = originalName || '';
  let mime = mimetype || '';

  if (filePath) {
    buffer = await fs.promises.readFile(filePath);
  } else if (fileUrl) {
    const fetched = await fetchFileFromUrl(fileUrl);
    buffer = fetched.buffer;
    filename = fetched.filename;
    mime = fetched.mimetype;
  } else {
    throw new Error('Fayl yuklang yoki fayl linkini kiriting');
  }

  const { titleSuggestion, questions, extractedEntries } = await parseBufferIntoQuestions(
    buffer,
    filename,
    mime
  );

  if (!questions.length) {
    throw new Error(
      'Fayldan test savollarini ajratib bo‘lmadi. Savollar "1. Savol? A) ... B) ..." ko‘rinishida aniq yozilganligini tekshiring.'
    );
  }

  const missingAnswersCount = questions.filter((q) => !q.answerDetected).length;
  const warnings = [];
  if (missingAnswersCount > 0) {
    warnings.push(
      `${missingAnswersCount} ta savolda to‘g‘ri javob belgilanmagani uchun A varianti tanlandi — saqlashdan oldin tekshirib oling.`
    );
  }

  const baseName = path.basename(filename, path.extname(filename)).replace(/[_-]+/g, ' ').trim();

  return {
    titleSuggestion: titleSuggestion || (baseName && baseName !== 'imported test' ? baseName : ''),
    questions,
    warnings,
    sourceInfo: {
      filename,
      extractedEntries,
      totalQuestions: questions.length,
      detectedAnswers: questions.length - missingAnswersCount,
    },
  };
};

module.exports = {
  parseTestSource,
  parseQuestionsFromText,
  parseBufferIntoQuestions,
};
