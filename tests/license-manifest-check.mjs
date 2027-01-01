import { readFileSync, existsSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createHash } from 'crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const csv = readFileSync(join(ROOT, 'license-manifest.csv'), 'utf8').trim().split(/\r?\n/);
const header = csv.shift().split(',');
const required = ['asset', 'original_source', 'terms_url', 'terms_date_checked', 'attribution', 'author', 'use_rights_claimed', 'proof_found'];
let failed = 0;
if (required.some((h, i) => header[i] !== h)) {
  console.log('FAIL header mismatch', header);
  failed++;
}

function parse(line) {
  const out = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (q && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else q = !q;
    } else if (c === ',' && !q) {
      out.push(cur);
      cur = '';
    } else cur += c;
  }
  out.push(cur);
  return out;
}

const rows = csv.map(parse).map((cols) => Object.fromEntries(header.map((h, i) => [h, cols[i] || ''])));
const assets = new Set(rows.map((r) => r.asset));
for (const img of readdirSync(join(ROOT, 'images'))) {
  const a = `images/${img}`;
  if (!assets.has(a)) {
    console.log('FAIL image missing from manifest', a);
    failed++;
  }
}
for (const key of [
  'economic-data:FRED-service',
  'economic-data:BLS',
  'economic-data:BEA',
  'economic-data:World-Bank-Open-Data',
  'economic-data:IMF',
  'economic-data:OECD',
  'fred-series:EFFR',
  'fred-series:M1V',
  'fred-series:T10Y2Y'
]) {
  if (!assets.has(key)) {
    console.log('FAIL missing required asset row', key);
    failed++;
  }
}
for (const r of rows) {
  for (const k of required) {
    if (!String(r[k] || '').trim()) {
      console.log('FAIL empty field', r.asset, k);
      failed++;
    }
  }
}
// sha check for a sample image
const sample = rows.find((r) => r.asset === 'images/hero-financial-district.webp');
if (sample) {
  const buf = readFileSync(join(ROOT, sample.asset));
  const h = createHash('sha256').update(buf).digest('hex');
  if (!sample.proof_found.includes(h)) {
    console.log('FAIL image sha mismatch for hero');
    failed++;
  } else console.log('OK sample image sha matches manifest');
}
console.log(`manifest rows=${rows.length}`);
if (!failed) console.log('license-manifest check: no finding');
process.exit(failed ? 1 : 0);
