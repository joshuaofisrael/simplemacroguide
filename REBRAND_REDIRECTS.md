# Rebrand redirects (configure as Cloudflare 301)

Repo stubs use canonical + meta refresh for GitHub Pages. Prefer true 301 at the CDN.

| From | To | Reason |
|------|----|--------|
| `/topics/` | `/indicators/` | Thin textbook hub; indicator lookup is the new primary |
| `/topics/international-trade.html` | `/countries/` | Thin pillar; country hubs cover trade data pathways |
| `/topics/monetary-fiscal.html` | `/indicators/` | Thin pillar; policy rates and inflation live under indicators |
| `/data/us-inflation-rate-by-year` (extensionless) | `/data/us-inflation-rate-by-year.html` | Normalize GSC URL that had impressions but no file |

## Kept at their URLs (ranking or useful)

- Ranking explainers (including fiscal multipliers, money supply M1/M2, CPI vs PCE, core vs headline, BEA vs ONS GDP, inflation targeting, Taylor rule, production possibilities, fiscal dominance, and others with Search Console impressions)
- `/topics/supply-demand.html`, `/topics/inflation.html`, `/topics/gdp.html`, `/topics/unemployment.html` (impressions / positions worth keeping)
- `/data/` CPI reading guide
- `/ap-macroeconomics/` (impressions; de-emphasised in nav and home)
- Calculators, glossary, legal, consent, analytics unchanged in behaviour

Generated 31 Dec 2026.
