# Simple Macro Guide

Static educational site for **simplemacroguide.com**  
Brand: Simple Macro Guide — economic indicator lookup

## Local preview

From this directory:

```bash
cd /path/to/simplemacroguide
python3 -m http.server 8080
```

Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/) in a browser.

Or with Python 2 (legacy): `python -m SimpleHTTPServer 8080`.

No build step is required. HTML, CSS, and JS are ready to serve as-is.

## Namecheap / cPanel `public_html` upload

1. Log in to Namecheap (or your host) cPanel.
2. Open **File Manager** → navigate to `public_html` (or the subdomain folder for simplemacroguide.com).
3. Upload **all contents** of this project folder (not necessarily the parent folder name itself):
   - `index.html` at the web root
   - folders: `topics/`, `glossary/`, `countries/`, `calculators/`, `contact/`, `disclaimer/`, `css/`, `js/`
   - `robots.txt`, `sitemap.xml`
4. Prefer uploading a ZIP of the contents and extracting in File Manager if many files.
5. Ensure the domain’s document root points at that `public_html` (or subdomain directory).
6. Visit `https://simplemacroguide.com/` and spot-check: home, a topic page, glossary anchors, inflation calculator, and contact mailto subject `[Contact: simplemacroguide]`.

Optional: add a host-level HTTPS redirect (cPanel → Domains / Force HTTPS).

## Structure

| Path | Purpose |
|------|---------|
| `index.html` | Home (indicator lookup positioning) |
| `indicators/` | One structured page per economic indicator |
| `countries/` | Key indicator hubs (US, UK, euro area, Japan, Canada, China, Germany) |
| `explainers/` | Longer mechanism and comparison pages |
| `topics/` | Kept ranking pillars; thin hubs redirected (see REBRAND_REDIRECTS.md) |
| `glossary/` | ~30 terms with anchors |
| `calculators/` | Index + inflation adjuster |
| `contact/` | Mailto contact form |
| `disclaimer/` | Educational / not advice |
| `css/styles.css` | Shared styles |
| `js/main.js` | Nav, contact mailto, calculator |
| `robots.txt` / `sitemap.xml` | Crawlers |

## Notes

- Content is original educational prose. Not investment advice.
- Country pages link to World Bank, ONS, and FRED; illustrative figures are labelled EXAMPLE.
- Inflation calculator uses compound average rate; works offline.

## Content map (SEO expansion)

- `/indicators/` — structured lookup pages (CPI, core PCE, unemployment, GDP, jobs report, PPI, retail sales, …)
- `/countries/` — key indicator hubs by country or area
- `/explainers/` — long-form posts kept where they rank
- `/data/` — how to read CPI via FRED/ONS; US inflation by year lookup guide
- `/sources/` — primary source directory
- `/llms.txt` — machine-readable site summary
- `REBRAND_REDIRECTS.md` — thin page 301 list for Cloudflare
