# Legal gate report — simplemacroguide.com (2027-01-01)

Branch: `legal-gate-2027-01` (draft PR only; do not merge or deploy).  
Operator: Joshua Israel Ventures LLC.  
Focus: economic data licensing/attribution (FRED / BLS / BEA / World Bank / IMF / OECD), indicator date freshness, investment-advice disclaimers, consent gating, legal pages, license manifest.

## Overlapping open PRs (do not merge this gate into them)

| PR | Title | Overlap |
| --- | --- | --- |
| #68 (pending) | Rebrand as economic indicator lookup | Large: new `/indicators/` pages, FRED figures dated 31 Dec 2026, country hubs. This gate’s attribution/freshness notes should be ported onto those pages if #68 lands. |
| #61 | Date current economic figures and flag stale prints | Direct overlap on freshness dating of figures. |
| #62 | Load GA4 on every page with Consent Mode v2 | Consent / GA loading behaviour. |
| #67 | Deepen thin pages / jobs & CPI guides | Content + sourced guides. |
| #66 | Daily AP Macro graph exam | Content. |
| #65 / #64 / #63 | Expand thin pages / long guides | Content. |

## Live vs repo

- Live `https://simplemacroguide.com/` still embeds `googletagmanager.com/gtag/js` in HTML and fires a `google-analytics.com/g/collect` hit on first load before Accept (Consent Mode denied flags present, but the script is fetched). Branch gates GA + Cloudflare beacon until Accept.
- Live `/sources/` prose is ahead of pre-gate repo copy (richer FRED/BEA/BLS narrative). This branch adds licensing/attribution sections in-repo; after deploy, reconcile with any live-only copy (“live-only content, fix must be ported” if Cloudflare Pages remains ahead).
- Live privacy text lacked GPC wording at check time.

## Issue table

| domain | exact URL | observed issue | priority | current evidence | fix made | test results | unresolved / owner |
| --- | --- | --- | --- | --- | --- | --- | --- |
| simplemacroguide.com | /sources/ | Data source licences and required attributions not recorded on-page (FRED per-series copyright notes; BLS/BEA; WB CC BY 4.0; IMF/OECD own terms) | P0 | Pre-change `/sources/` was a link list only; FRED Legal FAQ requires keeping copyright notices and citing FRED; five linked series are `copyright-citation-required` (EFFR, M1V, M2V, T10Y2Y, T10Y3M) | Added licensing/attribution section, citation-required list, freshness guidance; linked from disclaimer/terms/data/related explainers & calculators; `license-manifest.csv` | legal-pages check OK; license-manifest check: no finding | IMF/OECD live terms pages blocked (403/challenge) from this environment — counsel/Joshua to confirm product-level terms before any bulk republication |
| simplemacroguide.com | FRED series used sitewide | Citation-required series quoted/linked without explicit keep-notice language | P0 | Series page HTML classes checked 2027-01-01 | Attribution notes on federal-funds-rate, velocity, yield-curve pages + calculators; central list on `/sources/` | Manual review + manifest rows | Per-series third-party owner permission beyond personal/educational linking not obtained — counsel if commercial redistribution expands |
| simplemacroguide.com | pages with dated indicator values | Figures can go stale; risk of readers treating snapshots as live or as advice | P0 | Many explainers cite Sep–Nov 2026 retrieves; today 2027-01-01 | Disclaimer + terms freshness language; sources “how to read dated figures”; data guide callout; not a wholesale figure refresh (overlaps #61/#68) | legal-pages OK | Full figure re-pull vs live releases — Joshua / content owners; coordinate with PR #61 and #68 |
| simplemacroguide.com | /disclaimer/ / footer / body copy | Investment-advice disclaimer present but advertising claim overstated AdSense | P0 | Disclaimer said site “shows Google AdSense”; repo HTML has no `adsbygoogle`; `ads.txt` empty (0 bytes); live home also had no adsbygoogle hit in consent crawl | Strengthened not-investment-advice + freshness; aligned AdSense wording with actual non-loading scripts; kept `ads.txt` file | legal-pages OK; consent crawl saw no adsbygoogle | If AdSense is enabled later: certified CMP for EEA/UK/CH — Joshua; counsel on ad disclosures |
| simplemacroguide.com | all pages / consent | Cloudflare Web Analytics beacon loaded without consent; no GPC handling; GA `page_location` not stripped of query strings | P0 | Inline `beacon.min.js` on every HTML page; `consent.js` lacked GPC / CF gating | Moved CF token to `window.__mtmCfBeacon`; load GA+CF only after Accept; GPC ⇒ deny; Accept/Reject equal; Cookie settings withdraw link; `page_location` without query string | Local consent test: 0 tracking before consent / after reject / under GPC; after Accept loads gtag + CF beacon. Live still ungated GA | Port to live/production after approval — Joshua; certified CMP still unresolved |
| simplemacroguide.com | /privacy/ /terms/ | Policy text claimed AdSense in use and CF always-on; terms light on third-party data rights | P0 | privacy/terms HTML before edit | Privacy + terms updated 2027-01-01 to match gated behaviour and data attribution | legal-pages OK | Counsel review of Florida terms / privacy — counsel |
| simplemacroguide.com | / (home), /sources/, /disclaimer/ | Accessibility target WCAG 2.2 AA (automated only) | P1 | N/A baseline | No markup regressions introduced for scanned pages | axe-core: **no finding** (0 violations) on home, sources, disclaimer; pa11y: **no finding** on same three | Manual keyboard/screenreader audit not run — qualified a11y review |
| simplemacroguide.com | legal page set | Inventory / link sanity | P1 | privacy, terms, disclaimer, sources, contact, editorial, image-policy present | Cross-links checked by script | legal-pages check: **no finding** | Contact form processor (FormSubmit) / retention counsel review optional |
| simplemacroguide.com | images/* | Image licence records | monitor | `legal/assets.json` already lists AI-owned assets | Manifest includes every `images/` file with sha256 proof; image-policy unchanged | license-manifest: **no finding**; all images present | Attribution ≠ permission for any future stock/third-party photos |
| simplemacroguide.com | animal/COPPA/TaxDeed/etc. portfolio items | Out of scope for this domain | — | N/A | Not applicable; left alone | — | — |
| simplemacroguide.com | scripts/legal_gate.py | Publishing hold gate | monitor | Existing pre-push / Actions gate | `legal_gate.py check --no-queue`: 91 pages, 0 HOLD_REVIEW | pass | Judgement-only accuracy of figures remains human |

## Tests actually run

1. `python3 scripts/legal_gate.py check --no-queue` → 91 pages, 0 HOLD_REVIEW.
2. Playwright consent test (`tests/consent-check.mjs`) against local branch build and live domain; US (`en-US`, `America/New_York`) and EEA-like (`de-DE`, `Europe/Berlin`); plus GPC. **Real geo-IP cannot be simulated.** Local branch met zero nonessential tracking before consent / after reject / under GPC. Live still requests GA collect on first load.
3. axe-core via Playwright on `/`, `/sources/`, `/disclaimer/` → **no finding**.
4. pa11y on the same three local URLs → **no finding**.
5. Legal-pages check (`tests/legal-pages-check.mjs`) → **no finding** for required wording/links.
6. License manifest check (`tests/license-manifest-check.mjs`) → **no finding** (77 rows; all images + provider + FRED series rows).

## Unresolved (owners)

- **counsel / Joshua:** IMF and OECD product-level copyright terms (live terms URLs not readable from this environment).
- **Joshua:** Deploy/port gated consent + privacy/disclaimer/sources text to the live Cloudflare Pages surface; reconcile live-only `/sources/` copy.
- **Joshua / content:** Coordinate freshness refreshes with open PRs #61 and #68; do not treat this PR as a full indicator re-pull.
- **Joshua:** Google-certified CMP before personalised ads in EEA/UK/CH; AdSense scripts not currently loaded.
- **qualified engineer:** Manual accessibility beyond axe/pa11y.

This report does **not** claim zero risk or legal compliance.
