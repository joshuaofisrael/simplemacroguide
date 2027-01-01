/**
 * Consent test (legal gate): fresh contexts against LIVE domain and local branch build.
 * US (en-US, America/New_York) and EEA-like (de-DE, Europe/Berlin). Real geo-IP cannot be simulated.
 */
import { chromium } from 'playwright';
import { createServer } from 'http';
import { readFileSync, existsSync, statSync } from 'fs';
import { extname, join, normalize } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const ROOT = join(__dirname, '..');
const LIVE = 'https://simplemacroguide.com';
const TRACK =
  /googletagmanager|google-analytics|googleads|pagead2|adsbygoogle|doubleclick|fundingchoices|googlesyndication|cloudflareinsights\.com\/beacon/i;

function contentType(p) {
  return (
    {
      '.html': 'text/html; charset=utf-8',
      '.js': 'text/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.webp': 'image/webp',
      '.svg': 'image/svg+xml',
      '.txt': 'text/plain; charset=utf-8',
      '.xml': 'application/xml',
      '.json': 'application/json',
      '.csv': 'text/csv; charset=utf-8'
    }[extname(p)] || 'application/octet-stream'
  );
}

function startLocal() {
  const server = createServer((req, res) => {
    let path = decodeURIComponent((req.url || '/').split('?')[0]);
    if (path.endsWith('/')) path += 'index.html';
    if (path === '') path = '/index.html';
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
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, base: `http://127.0.0.1:${port}` });
    });
  });
}

async function snapshot(page, label) {
  const reqs = [];
  const onReq = (r) => {
    const u = r.url();
    if (TRACK.test(u)) reqs.push(u);
  };
  page.on('request', onReq);
  await page.waitForTimeout(2500);
  page.off('request', onReq);
  const cookies = await page.context().cookies();
  const storage = await page.evaluate(() => {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      out[k] = localStorage.getItem(k);
    }
    return out;
  });
  const gaCookies = cookies.filter((c) => c.name === '_ga' || c.name.startsWith('_ga_'));
  return {
    label,
    trackingRequests: [...new Set(reqs)],
    gaCookieCount: gaCookies.length,
    localStorage: storage,
    bannerVisible: await page.locator('#mtm-consent').count()
  };
}

async function runScenario({ browser, base, locale, timezoneId, gpc, name }) {
  const context = await browser.newContext({
    locale,
    timezoneId,
    extraHTTPHeaders: gpc ? { 'Sec-GPC': '1' } : {}
  });
  if (gpc) {
    await context.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', {
        get: () => true,
        configurable: true
      });
    });
  }
  const page = await context.newPage();
  const out = { name, base, locale, timezoneId, gpc: !!gpc, steps: [] };

  await page.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  out.steps.push(await snapshot(page, '1_first_load_before_interaction'));

  if (!gpc && (await page.locator('#mtm-consent .rej').count())) {
    await page.locator('#mtm-consent .rej').click();
    out.steps.push(await snapshot(page, '2_after_reject'));
  } else {
    out.steps.push({ label: '2_after_reject', skipped: true, reason: gpc ? 'GPC auto-deny' : 'no reject button' });
  }

  if (!gpc && (await page.locator('[data-consent-open]').count())) {
    await page.locator('[data-consent-open]').first().click();
    if (await page.locator('#mtm-consent .rej').count()) {
      await page.locator('#mtm-consent .rej').click();
      out.steps.push(await snapshot(page, '3_after_withdraw_reject'));
    }
  } else {
    out.steps.push({ label: '3_after_withdraw_reject', skipped: true });
  }

  if (!gpc) {
    if (await page.locator('[data-consent-open]').count()) {
      await page.locator('[data-consent-open]').first().click();
    } else {
      await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
    }
    if (await page.locator('#mtm-consent .acc').count()) {
      await page.locator('#mtm-consent .acc').click();
      out.steps.push(await snapshot(page, '4_after_accept'));
    } else {
      out.steps.push({ label: '4_after_accept', skipped: true, reason: 'no accept button' });
    }
  } else {
    out.steps.push({ label: '4_after_accept', skipped: true, reason: 'GPC scenario does not accept' });
  }

  await context.close();
  return out;
}

function summarize(results) {
  const lines = [];
  for (const r of results) {
    lines.push(`## ${r.name}`);
    for (const s of r.steps) {
      if (s.skipped) {
        lines.push(`- ${s.label}: skipped (${s.reason || ''})`);
        continue;
      }
      lines.push(
        `- ${s.label}: tracking=${s.trackingRequests.length} gaCookies=${s.gaCookieCount} banner=${s.bannerVisible} consentLS=${s.localStorage['mtm-analytics-consent'] || '(none)'}`
      );
      if (s.trackingRequests.length) {
        for (const u of s.trackingRequests.slice(0, 8)) lines.push(`  · ${u}`);
      }
    }
  }
  return lines.join('\n');
}

const { server, base: localBase } = await startLocal();
const browser = await chromium.launch({ headless: true });
const results = [];
try {
  for (const [name, base] of [
    ['LOCAL_US', localBase],
    ['LIVE_US', LIVE],
    ['LOCAL_EEA_LIKE', localBase],
    ['LIVE_EEA_LIKE', LIVE]
  ]) {
    const eea = name.includes('EEA');
    results.push(
      await runScenario({
        browser,
        base,
        locale: eea ? 'de-DE' : 'en-US',
        timezoneId: eea ? 'Europe/Berlin' : 'America/New_York',
        gpc: false,
        name
      })
    );
  }
  results.push(
    await runScenario({
      browser,
      base: localBase,
      locale: 'en-US',
      timezoneId: 'America/New_York',
      gpc: true,
      name: 'LOCAL_US_GPC'
    })
  );
  results.push(
    await runScenario({
      browser,
      base: LIVE,
      locale: 'en-US',
      timezoneId: 'America/New_York',
      gpc: true,
      name: 'LIVE_US_GPC'
    })
  );
} finally {
  await browser.close();
  server.close();
}

const text = summarize(results);
console.log(text);
console.log('\nNOTE: Real geo-IP for EEA/UK/CH cannot be simulated; EEA-like runs use de-DE + Europe/Berlin only.');

// Branch target expectations on LOCAL only
function badLocalBeforeConsent(step) {
  return step.trackingRequests.some((u) => /googletagmanager|google-analytics|pagead2|adsbygoogle|doubleclick|fundingchoices|cloudflareinsights\.com\/beacon/i.test(u));
}
const localFirst = results.find((r) => r.name === 'LOCAL_US').steps.find((s) => s.label === '1_first_load_before_interaction');
const localReject = results.find((r) => r.name === 'LOCAL_US').steps.find((s) => s.label === '2_after_reject');
const localGpc = results.find((r) => r.name === 'LOCAL_US_GPC').steps.find((s) => s.label === '1_first_load_before_interaction');
let failed = false;
if (badLocalBeforeConsent(localFirst)) {
  console.error('FAIL local: nonessential tracking before consent');
  failed = true;
}
if (badLocalBeforeConsent(localReject)) {
  console.error('FAIL local: nonessential tracking after reject');
  failed = true;
}
if (badLocalBeforeConsent(localGpc)) {
  console.error('FAIL local: nonessential tracking under GPC');
  failed = true;
}
process.exit(failed ? 1 : 0);
