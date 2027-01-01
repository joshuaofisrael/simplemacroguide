import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFileSync, existsSync, statSync } from 'fs';
import { extname, join, normalize } from 'path';
import { fileURLToPath } from 'url';
import axeSource from 'axe-core';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const ROOT = join(__dirname, '..');
const PAGES = ['/', '/sources/', '/disclaimer/'];

function contentType(p) {
  return (
    {
      '.html': 'text/html; charset=utf-8',
      '.js': 'text/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.webp': 'image/webp'
    }[extname(p)] || 'application/octet-stream'
  );
}

function startLocal() {
  const server = createServer((req, res) => {
    let path = decodeURIComponent((req.url || '/').split('?')[0]);
    if (path.endsWith('/')) path += 'index.html';
    const file = normalize(join(ROOT, path.replace(/^\//, '')));
    if (!file.startsWith(ROOT) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404);
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType(file) });
    res.end(readFileSync(file));
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ server, base: `http://127.0.0.1:${server.address().port}` }));
  });
}

const { server, base } = await startLocal();
const browser = await chromium.launch({ headless: true });
const summary = [];
try {
  for (const path of PAGES) {
    const page = await browser.newPage();
    await page.goto(base + path, { waitUntil: 'domcontentloaded' });
    // dismiss banner interaction not required for axe; keep DOM as first load
    await page.addScriptTag({ content: axeSource.source });
    const results = await page.evaluate(async () => await axe.run(document, { resultTypes: ['violations'] }));
    summary.push({
      path,
      violations: results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.length
      }))
    });
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}

for (const s of summary) {
  console.log(`PAGE ${s.path}: ${s.violations.length} axe violations`);
  for (const v of s.violations) console.log(`  - [${v.impact}] ${v.id}: ${v.help} (${v.nodes} nodes)`);
}
const serious = summary.flatMap((s) => s.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious'));
process.exit(serious.length ? 1 : 0);
