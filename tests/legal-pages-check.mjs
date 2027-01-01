import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const pages = [
  'privacy/index.html',
  'terms/index.html',
  'disclaimer/index.html',
  'sources/index.html',
  'contact/index.html',
  'editorial/index.html',
  'image-policy/index.html'
];

const must = {
  'privacy/index.html': [/Joshua Israel Ventures LLC/i, /Cookie settings/i, /Global Privacy Control|GPC/i, /Consent Mode/i, /not currently loaded|do not include Google AdSense/i],
  'terms/index.html': [/not financial, investment/i, /dated snapshots/i, /FRED/i, /World Bank/i, /IMF/i, /OECD/i],
  'disclaimer/index.html': [/Not investment advice/i, /date freshness|dated snapshots/i, /sources and data attribution/i],
  'sources/index.html': [/FRED/i, /citation required/i, /CC BY 4\.0/i, /BLS/i, /BEA/i, /IMF/i, /OECD/i]
};

let failed = 0;
for (const rel of pages) {
  const p = join(ROOT, rel);
  if (!existsSync(p)) {
    console.log(`MISSING ${rel}`);
    failed++;
    continue;
  }
  const html = readFileSync(p, 'utf8');
  const status = [];
  if (!/Joshua Israel Ventures LLC/i.test(html) && rel !== 'editorial/index.html' && rel !== 'image-policy/index.html') {
    // still check contact has operator? contact may
  }
  if (!/not investment advice|Not financial, investment|educational/i.test(html) && ['disclaimer/index.html', 'terms/index.html', 'sources/index.html'].includes(rel)) {
    status.push('missing investment-advice / educational signal');
  }
  for (const re of must[rel] || []) {
    if (!re.test(html)) status.push(`missing /${re.source}/`);
  }
  // link check: internal legal cross-links resolve
  const hrefs = [...html.matchAll(/href="(\.\.\/[^"#]+|\/[^"#]+)"/g)].map((m) => m[1]);
  for (const h of hrefs) {
    if (h.startsWith('mailto:') || h.startsWith('http')) continue;
    let target;
    if (h.startsWith('/')) target = join(ROOT, h.slice(1), h.endsWith('/') ? 'index.html' : '');
    else target = join(ROOT, dirname(rel), h);
    if (h.endsWith('/')) target = join(target, 'index.html');
    // only check legal-ish targets
    if (!/privacy|terms|disclaimer|sources|contact|editorial|image-policy/.test(h)) continue;
    const candidates = [target, join(target, 'index.html')];
    if (!candidates.some((c) => existsSync(c))) {
      // try file as-is without index
      if (!existsSync(target.replace(/\/index\.html$/, ''))) status.push(`broken link ${h}`);
    }
  }
  if (status.length) {
    console.log(`FAIL ${rel}: ${status.join('; ')}`);
    failed++;
  } else {
    console.log(`OK ${rel}`);
  }
}

// Live vs repo note for sources (presence of licensing section locally)
const liveFetch = await fetch('https://simplemacroguide.com/privacy/').then((r) => r.text()).catch((e) => String(e));
const liveHasGpc = /Global Privacy Control|GPC/i.test(liveFetch);
console.log(liveHasGpc ? 'LIVE privacy already mentions GPC' : 'LIVE privacy differs (no GPC wording) — live-only gap / fix must be ported after merge');
const liveHome = await fetch('https://simplemacroguide.com/').then((r) => r.text());
const liveUngatedGa = /googletagmanager\.com\/gtag\/js/.test(liveHome);
console.log(liveUngatedGa ? 'LIVE home still loads gtag.js in HTML (ahead/behind mismatch vs gated branch)' : 'LIVE home does not embed ungated gtag.js');

process.exit(failed ? 1 : 0);
