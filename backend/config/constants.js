const path = require('node:path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, '..', '..', 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const CATEGORY_LABELS = {
  villa: 'Müstakil Villa',
  daire: 'Rezidans & Daire',
  otel_odasi: 'Butik Otel Odası',
  bungalov: 'Doğa & Bungalov',
  paylasimli_oda: 'Paylaşımlı Oda'
};

module.exports = {
  PORT,
  PUBLIC_DIR,
  MIME_TYPES,
  CATEGORY_LABELS
};

