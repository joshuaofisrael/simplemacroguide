#!/usr/bin/env python3
"""Generate indicator lookup pages, country hubs, redirects, and chrome updates."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RETRIEVED = "31 Dec 2026"
PUBLISHED = "2026-12-31"
MODIFIED = "2026-12-31"

# Sourced FRED figures (levels / rates computed from FRED CSV history on RETRIEVED).
# Never invent: every number below was pulled from fred.stlouisfed.org graph CSV.
FIGURES = {
    "CPIAUCSL": {
        "period": "November 2026",
        "level": "337.196",
        "yoy": "3.73%",
        "note": "Seasonally adjusted CPI for All Urban Consumers index level; year over year percent change computed from the same FRED series versus November 2025.",
        "url": "https://fred.stlouisfed.org/series/CPIAUCSL",
    },
    "CPILFESL": {
        "period": "November 2026",
        "level": "340.732",
        "yoy": "2.93%",
        "note": "Seasonally adjusted CPI less food and energy; year over year percent change versus November 2025.",
        "url": "https://fred.stlouisfed.org/series/CPILFESL",
    },
    "PCEPI": {
        "period": "November 2026",
        "level": "132.847",
        "yoy": "3.75%",
        "note": "PCE Price Index; year over year percent change versus November 2025.",
        "url": "https://fred.stlouisfed.org/series/PCEPI",
    },
    "PCEPILFE": {
        "period": "November 2026",
        "level": "131.710",
        "yoy": "3.41%",
        "note": "PCE excluding food and energy (core PCE); year over year percent change versus November 2025.",
        "url": "https://fred.stlouisfed.org/series/PCEPILFE",
    },
    "UNRATE": {
        "period": "November 2026",
        "level": "4.0%",
        "yoy": None,
        "note": "Civilian unemployment rate (U-3), seasonally adjusted, percent.",
        "url": "https://fred.stlouisfed.org/series/UNRATE",
    },
    "PAYEMS": {
        "period": "November 2026",
        "level": "159,209 thousand",
        "mom": "−6 thousand from October 2026",
        "note": "All employees, total nonfarm, seasonally adjusted, thousands of persons. Month change is the difference in FRED levels.",
        "url": "https://fred.stlouisfed.org/series/PAYEMS",
    },
    "A191RL1Q225SBEA": {
        "period": "2026 Q3",
        "level": "4.3%",
        "note": "Real GDP, percent change from preceding quarter, seasonally adjusted annual rate (BEA via FRED).",
        "url": "https://fred.stlouisfed.org/series/A191RL1Q225SBEA",
    },
    "GDPC1": {
        "period": "2026 Q3",
        "level": "24,663.360",
        "note": "Real Gross Domestic Product, billions of chained 2017 dollars, seasonally adjusted annual rate.",
        "url": "https://fred.stlouisfed.org/series/GDPC1",
    },
    "PPIACO": {
        "period": "November 2026",
        "level": "290.869",
        "yoy": "11.06%",
        "note": "Producer Price Index by Commodity: All Commodities; year over year percent change versus November 2025.",
        "url": "https://fred.stlouisfed.org/series/PPIACO",
    },
    "RSXFS": {
        "period": "November 2026",
        "level": "654,679",
        "yoy": "6.03%",
        "note": "Advance real retail and food services sales, seasonally adjusted, millions of dollars; year over year versus November 2025.",
        "url": "https://fred.stlouisfed.org/series/RSXFS",
    },
    "JTSJOL": {
        "period": "October 2026",
        "level": "7,739 thousand",
        "note": "Job openings, total nonfarm, seasonally adjusted, thousands (JOLTS).",
        "url": "https://fred.stlouisfed.org/series/JTSJOL",
    },
    "INDPRO": {
        "period": "November 2026",
        "level": "102.2902",
        "yoy": "1.84%",
        "note": "Industrial Production Index; year over year versus November 2025.",
        "url": "https://fred.stlouisfed.org/series/INDPRO",
    },
    "HOUST": {
        "period": "November 2026",
        "level": "1,191 thousand",
        "note": "Housing starts, total new privately owned, seasonally adjusted annual rate, thousands of units.",
        "url": "https://fred.stlouisfed.org/series/HOUST",
    },
    "FEDFUNDS": {
        "period": "November 2026",
        "level": "3.88%",
        "note": "Federal Funds Effective Rate, monthly average, percent.",
        "url": "https://fred.stlouisfed.org/series/FEDFUNDS",
    },
}

CONSENT = '''<script>window.__mtmGaId="G-LEF2FRZZ2N";window.dataLayer=window.dataLayer||[];window.gtag=function(){{dataLayer.push(arguments);}};gtag("consent","default",{{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",functionality_storage:"denied",personalization_storage:"denied",security_storage:"granted"}});</script>
<script src="{consent_src}" defer></script>'''

CF = "<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{\"token\": \"dec4f4e1d796410298bde95049563074\"}'></script><!-- End Cloudflare Web Analytics -->"

NAV_ITEMS = [
    ("Home", "{home}"),
    ("Indicators", "{indicators}"),
    ("Countries", "{countries}"),
    ("Explainers", "{explainers}"),
    ("Glossary", "{glossary}"),
    ("Calculators", "{calculators}"),
    ("About", "{about}"),
    ("FAQ", "{faq}"),
    ("Contact", "{contact}"),
]


def nav_html(prefix: str, current: str | None) -> str:
    paths = {
        "Home": f"{prefix}",
        "Indicators": f"{prefix}indicators/",
        "Countries": f"{prefix}countries/",
        "Explainers": f"{prefix}explainers/",
        "Glossary": f"{prefix}glossary/",
        "Calculators": f"{prefix}calculators/",
        "About": f"{prefix}about/",
        "FAQ": f"{prefix}faq/",
        "Contact": f"{prefix}contact/",
    }
    # fix home empty
    if prefix == "":
        paths["Home"] = ""
    elif prefix == "../":
        paths["Home"] = "../"
    elif prefix == "../../":
        paths["Home"] = "../../"
    lis = []
    for label, href in paths.items():
        cur = ' aria-current="page"' if label == current else ""
        lis.append(f'<li><a href="{href}"{cur}>{label}</a></li>')
    return "<ul>\n" + "\n".join(lis) + "\n</ul>"


def header(prefix: str, current: str | None) -> str:
    home = "" if prefix == "" else prefix
    return f'''<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
<div class="header-inner">
<a class="logo" href="{home}">Simple <span>Macro</span> Guide</a>
<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
<nav class="site-nav" id="site-nav" aria-label="Primary">{nav_html(prefix, current)}</nav>
</div>
</header>'''


def footer(prefix: str) -> str:
    home = "" if prefix == "" else prefix
    return f'''<footer class="site-footer">
<div class="footer-inner">
<div>
<a class="logo" href="{home}" style="color:#fff;text-decoration:none">Simple <span style="color:#a8d4d4">Macro</span> Guide</a>
<p style="margin:0.6rem 0 0;max-width:28rem">Economic indicator lookup for readers who want to know what a release measures, who publishes it, and how to read it. Educational only; not investment advice.</p>
</div>
<div>
<h2>Explore</h2>
<ul>
<li><a href="{prefix}indicators/">Indicators</a></li>
<li><a href="{prefix}countries/">Countries</a></li>
<li><a href="{prefix}explainers/">Explainers</a></li>
<li><a href="{prefix}glossary/">Glossary</a></li>
<li><a href="{prefix}calculators/">Calculators</a></li>
<li><a href="{prefix}sources/">Sources</a></li>
</ul>
</div>
<div>
<h2>About</h2>
<ul>
<li><a href="{prefix}about/">About</a></li>
<li><a href="{prefix}faq/">FAQ</a></li>
<li><a href="{prefix}contact/">Contact</a></li>
<li><a href="{prefix}disclaimer/">Disclaimer</a></li>
<li><a href="{prefix}editorial/">Editorial policy</a></li>
<li><a href="mailto:joshuaofisrael@gmail.com?subject=%5BContact%3A%20simplemacroguide%5D">Email</a></li>
</ul>
</div>
<div class="footer-note">
<p>Content is for education. Not financial, investment, tax, or legal advice. Verify figures with primary sources such as BLS, BEA, FRED, and ONS.</p>
<ul class="footer-legal-links" aria-label="Legal">
<li><a href="{prefix}terms/">Terms of Use</a></li>
<li><a href="{prefix}privacy/">Privacy Policy</a></li>
<li><a href="{prefix}image-policy/">Image policy</a></li>
<li><a href="{prefix}disclaimer/">Disclaimer</a></li>
<li><a href="{prefix}contact/">Contact</a></li>
<li><button type="button" class="consent-link" data-consent-open>Cookie choices</button></li>
</ul>
</div>
</div>
</footer>
<script src="{prefix}js/main.js"></script>
{CF}'''


def fact_box(rows: list[tuple[str, str]]) -> str:
    items = "\n".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in rows)
    return f'''<dl class="lookup-facts" aria-label="Indicator facts">
{items}
</dl>'''


def page_shell(
    *,
    title: str,
    description: str,
    canonical: str,
    og_image: str,
    og_alt: str,
    prefix: str,
    current_nav: str,
    body: str,
    json_ld: list[dict],
) -> str:
    consent = CONSENT.format(consent_src=f"{prefix}js/consent.js")
    ld = "\n".join(
        f'<script type="application/ld+json">\n{json.dumps(obj, indent=2)}\n</script>'
        for obj in json_ld
    )
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{description}">
<link rel="canonical" href="{canonical}">
<meta name="theme-color" content="#2a6f6f">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:type" content="article">
<meta property="og:url" content="{canonical}">
<meta property="og:site_name" content="Simple Macro Guide">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{description}">
<meta property="og:image" content="{og_image}">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="720">
<meta property="og:image:alt" content="{og_alt}">
<meta name="twitter:image" content="{og_image}">
<meta name="twitter:image:alt" content="{og_alt}">
<link rel="stylesheet" href="{prefix}css/styles.css">
{ld}
{consent}
</head>
<body>
{header(prefix, current_nav)}
<main id="main">
{body}
</main>
{footer(prefix)}
</body>
</html>
'''


ORG = {
    "@type": "Organization",
    "@id": "https://simplemacroguide.com/#organization",
    "name": "Simple Macro Guide",
    "url": "https://simplemacroguide.com/",
    "brand": {"@type": "Brand", "name": "Simple Macro Guide"},
}


def article_ld(headline, description, url, image, about_name, faqs=None):
    art = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": headline,
        "description": description,
        "url": url,
        "image": image,
        "datePublished": PUBLISHED,
        "dateModified": MODIFIED,
        "author": ORG,
        "publisher": ORG,
        "isAccessibleForFree": True,
        "inLanguage": "en",
        "about": {"@type": "Thing", "name": about_name},
    }
    crumbs = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://simplemacroguide.com/"},
            {"@type": "ListItem", "position": 2, "name": "Indicators", "item": "https://simplemacroguide.com/indicators/"},
            {"@type": "ListItem", "position": 3, "name": headline, "item": url},
        ],
    }
    out = [art, crumbs]
    if faqs:
        out.append(
            {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "url": url,
                "publisher": ORG,
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": q,
                        "acceptedAnswer": {"@type": "Answer", "text": a},
                    }
                    for q, a in faqs
                ],
            }
        )
    return out


INDICATORS = []


def add_indicator(spec: dict):
    INDICATORS.append(spec)


# ---------- indicator specs ----------
add_indicator(
    {
        "slug": "cpi",
        "name": "CPI",
        "h1": "What is the CPI and how do you read it?",
        "title": "CPI: what it measures, who publishes it, and how to read it | Simple Macro Guide",
        "description": "US Consumer Price Index (CPI): what it measures, BLS publisher, release schedule, FRED series, and how to read year over year prints.",
        "image": "topics-grocery-aisle.webp",
        "alt": "A grocery aisle with shelves of packaged food and price labels",
        "facts": [
            ("What it measures", "Change in prices for a basket of consumer goods and services paid by urban consumers."),
            ("Who publishes it", '<a href="https://www.bls.gov/cpi/" rel="noopener noreferrer">US Bureau of Labor Statistics (BLS)</a>'),
            ("Release schedule", "Monthly. BLS typically publishes around the middle of the following month (see the BLS release calendar)."),
            ("Primary FRED series", '<a href="https://fred.stlouisfed.org/series/CPIAUCSL" rel="noopener noreferrer">CPIAUCSL</a> (headline, seasonally adjusted index); <a href="https://fred.stlouisfed.org/series/CPILFESL" rel="noopener noreferrer">CPILFESL</a> (less food and energy).'),
            ("Also see", '<a href="core-pce.html">Core PCE</a>, <a href="../explainers/cpi-vs-pce.html">CPI vs PCE</a>, <a href="../explainers/core-vs-headline-inflation.html">core vs headline</a>'),
        ],
        "lede": "The Consumer Price Index (CPI) is the BLS measure of consumer price change that most US headlines quote. This page is a lookup card for what CPI covers, who publishes it, when it lands, and how to open the series on FRED without inventing a forecast.",
        "body_sections": f'''
<h2>How to read a CPI print</h2>
<p>Start with the index level on FRED, then switch the chart units to percent change from a year ago for the usual inflation rate. Month to month percent changes are noisier. Headline CPI includes food and energy; the less food and energy series is the common “core CPI” watch.</p>
<p>UK readers should not treat US CPI as interchangeable with ONS CPI or CPIH. Weights, housing treatment, and formulas differ. For a side by side of US CPI and PCE, see the <a href="../explainers/cpi-vs-pce.html">CPI versus PCE explainer</a>.</p>
<h2>Latest figure (sourced)</h2>
<p>FRED series <a href="{FIGURES['CPIAUCSL']['url']}" rel="noopener noreferrer">CPIAUCSL</a> for {FIGURES['CPIAUCSL']['period']} shows an index level of {FIGURES['CPIAUCSL']['level']}. The year over year percent change versus November 2025, computed from that same FRED history, is {FIGURES['CPIAUCSL']['yoy']}. Retrieved {RETRIEVED}.</p>
<p>Core CPI via <a href="{FIGURES['CPILFESL']['url']}" rel="noopener noreferrer">CPILFESL</a> for {FIGURES['CPILFESL']['period']} is index {FIGURES['CPILFESL']['level']}, year over year {FIGURES['CPILFESL']['yoy']}. Retrieved {RETRIEVED}.</p>
''',
        "faqs": [
            ("What does CPI stand for?", "Consumer Price Index. In the US it is published by the Bureau of Labor Statistics."),
            ("Where do I open the series?", "FRED series CPIAUCSL for headline CPI and CPILFESL for CPI less food and energy."),
            ("Is CPI the Fed’s preferred inflation measure?", "The Federal Reserve often discusses the PCE price index. CPI remains the most cited consumer inflation headline. See CPI versus PCE."),
        ],
        "sources": [
            ('BLS Consumer Price Index program', 'https://www.bls.gov/cpi/'),
            ('FRED CPIAUCSL', FIGURES['CPIAUCSL']['url']),
            ('FRED CPILFESL', FIGURES['CPILFESL']['url']),
        ],
    }
)

add_indicator(
    {
        "slug": "core-pce",
        "name": "Core PCE",
        "h1": "What is core PCE and how do you read it?",
        "title": "Core PCE: what it measures, who publishes it, and how to read it | Simple Macro Guide",
        "description": "Core PCE price index: BEA publisher, what it excludes, release timing, FRED PCEPILFE, and how to read the Fed’s preferred underlying inflation gauge.",
        "image": "explainers-inflation-targeting-grocery.webp",
        "alt": "Grocery items arranged on a wooden table",
        "facts": [
            ("What it measures", "Personal Consumption Expenditures prices excluding food and energy, the Fed’s common “core” inflation gauge."),
            ("Who publishes it", '<a href="https://www.bea.gov/" rel="noopener noreferrer">US Bureau of Economic Analysis (BEA)</a>'),
            ("Release schedule", "Monthly with the Personal Income and Outlays release (see the BEA release schedule)."),
            ("Primary FRED series", '<a href="https://fred.stlouisfed.org/series/PCEPILFE" rel="noopener noreferrer">PCEPILFE</a> (core); <a href="https://fred.stlouisfed.org/series/PCEPI" rel="noopener noreferrer">PCEPI</a> (headline PCE).'),
            ("Also see", '<a href="cpi.html">CPI</a>, <a href="pce.html">Headline PCE</a>, <a href="../explainers/cpi-vs-pce.html">CPI vs PCE</a>'),
        ],
        "lede": "Core PCE strips food and energy from the PCE price index so readers can watch underlying consumer inflation. Markets and the Fed discuss it often. This page maps the publisher, the schedule, and the FRED series.",
        "body_sections": f'''
<h2>How to read core PCE</h2>
<p>On FRED, open PCEPILFE and view percent change from a year ago for a standard year over year rate. PCE weights follow consumer spending shares and are updated more continuously than CPI weights, which is one reason CPI and PCE can diverge. Details live on the <a href="../explainers/cpi-vs-pce.html">CPI versus PCE</a> page.</p>
<h2>Latest figure (sourced)</h2>
<p>FRED <a href="{FIGURES['PCEPILFE']['url']}" rel="noopener noreferrer">PCEPILFE</a> for {FIGURES['PCEPILFE']['period']} shows index level {FIGURES['PCEPILFE']['level']}. Year over year versus November 2025 is {FIGURES['PCEPILFE']['yoy']}. Retrieved {RETRIEVED}.</p>
''',
        "faqs": [
            ("What does core PCE exclude?", "Food and energy. The rest of personal consumption prices remain."),
            ("Who publishes core PCE?", "The Bureau of Economic Analysis, in the Personal Income and Outlays package."),
            ("Which FRED ticker should I bookmark?", "PCEPILFE for core PCE prices."),
        ],
        "sources": [
            ('BEA', 'https://www.bea.gov/'),
            ('FRED PCEPILFE', FIGURES['PCEPILFE']['url']),
        ],
    }
)

add_indicator(
    {
        "slug": "pce",
        "name": "PCE",
        "h1": "What is the PCE price index and how do you read it?",
        "title": "PCE price index: what it measures, who publishes it, and how to read it | Simple Macro Guide",
        "description": "Headline PCE price index from BEA: what it measures, release schedule, FRED PCEPI, and how it differs from CPI.",
        "image": "topics-grocery-aisle.webp",
        "alt": "A grocery aisle with shelves of packaged food and price labels",
        "facts": [
            ("What it measures", "Prices for goods and services in personal consumption expenditures, the consumption slice of US GDP."),
            ("Who publishes it", '<a href="https://www.bea.gov/" rel="noopener noreferrer">BEA</a>'),
            ("Release schedule", "Monthly with Personal Income and Outlays."),
            ("Primary FRED series", '<a href="https://fred.stlouisfed.org/series/PCEPI" rel="noopener noreferrer">PCEPI</a>'),
            ("Also see", '<a href="core-pce.html">Core PCE</a>, <a href="cpi.html">CPI</a>'),
        ],
        "lede": "The PCE price index is BEA’s broad consumer inflation measure. Headline PCE includes food and energy; core PCE removes them.",
        "body_sections": f'''
<h2>How to read headline PCE</h2>
<p>Use FRED PCEPI, then percent change from a year ago. Compare with CPI only after you know the basket and formula differences. The Fed’s longer run goal is stated in terms of PCE inflation; see the <a href="../explainers/inflation-targeting.html">inflation targeting explainer</a>.</p>
<h2>Latest figure (sourced)</h2>
<p>FRED <a href="{FIGURES['PCEPI']['url']}" rel="noopener noreferrer">PCEPI</a> for {FIGURES['PCEPI']['period']} is index {FIGURES['PCEPI']['level']}, year over year {FIGURES['PCEPI']['yoy']} versus November 2025. Retrieved {RETRIEVED}.</p>
''',
        "faqs": [
            ("Is PCE the same as CPI?", "No. Different baskets, weights, and formulas. See CPI versus PCE."),
            ("Where is the series on FRED?", "PCEPI for headline PCE prices."),
        ],
        "sources": [
            ('BEA', 'https://www.bea.gov/'),
            ('FRED PCEPI', FIGURES['PCEPI']['url']),
        ],
    }
)

add_indicator(
    {
        "slug": "unemployment-rate",
        "name": "Unemployment rate",
        "h1": "What is the unemployment rate and how do you read it?",
        "title": "Unemployment rate: what it measures, who publishes it, and how to read it | Simple Macro Guide",
        "description": "US U-3 unemployment rate from BLS: definition, release schedule with the jobs report, FRED UNRATE, and how to read it alongside U-6.",
        "image": "explainers-types-of-unemployment-desk.webp",
        "alt": "An empty office desk with a small plant",
        "facts": [
            ("What it measures", "Share of the civilian labor force that is jobless and actively looking for work (U-3)."),
            ("Who publishes it", '<a href="https://www.bls.gov/cps/" rel="noopener noreferrer">BLS Current Population Survey (CPS)</a>'),
            ("Release schedule", "Monthly, usually the first Friday, in The Employment Situation (jobs report)."),
            ("Primary FRED series", '<a href="https://fred.stlouisfed.org/series/UNRATE" rel="noopener noreferrer">UNRATE</a>'),
            ("Also see", '<a href="jobs-report.html">Jobs report</a>, <a href="../explainers/u3-vs-u6-unemployment.html">U-3 vs U-6</a>'),
        ],
        "lede": "The unemployment rate answers a narrow question: of people in the labor force, what share are unemployed under the BLS U-3 definition. It is not the same as the employment population ratio or payroll job growth.",
        "body_sections": f'''
<h2>How to read the unemployment rate</h2>
<p>UNRATE is already a percent. A falling rate can reflect more hiring, or people leaving the labor force. Pair it with the <a href="../explainers/labor-force-participation-rate.html">labor force participation rate</a> and with <a href="../explainers/u3-vs-u6-unemployment.html">U-6</a> when you care about underemployment.</p>
<h2>Latest figure (sourced)</h2>
<p>FRED <a href="{FIGURES['UNRATE']['url']}" rel="noopener noreferrer">UNRATE</a> for {FIGURES['UNRATE']['period']} is {FIGURES['UNRATE']['level']}. Retrieved {RETRIEVED}.</p>
''',
        "faqs": [
            ("Who publishes the US unemployment rate?", "The Bureau of Labor Statistics from the Current Population Survey."),
            ("When is it released?", "With The Employment Situation, typically the first Friday of the month."),
            ("Is U-3 the only unemployment measure?", "No. BLS also publishes U-1 through U-6. See U-3 versus U-6."),
        ],
        "sources": [
            ('BLS CPS', 'https://www.bls.gov/cps/'),
            ('FRED UNRATE', FIGURES['UNRATE']['url']),
        ],
    }
)

add_indicator(
    {
        "slug": "jobs-report",
        "name": "Jobs report",
        "h1": "What is the jobs report and how do you read it?",
        "title": "Jobs report (nonfarm payrolls): what it measures, who publishes it, how to read it | Simple Macro Guide",
        "description": "The Employment Situation (jobs report): nonfarm payrolls, unemployment rate, BLS publishers, first Friday schedule, and FRED PAYEMS.",
        "image": "explainers-labor-force-participation-platform.webp",
        "alt": "An empty train platform at dawn",
        "facts": [
            ("What it measures", "Monthly labor market snapshot: payroll employment (CES), unemployment and labor force (CPS), hours and earnings."),
            ("Who publishes it", '<a href="https://www.bls.gov/ces/" rel="noopener noreferrer">BLS</a> (Current Employment Statistics and Current Population Survey)'),
            ("Release schedule", "Monthly, typically the first Friday, as The Employment Situation."),
            ("Primary FRED series", '<a href="https://fred.stlouisfed.org/series/PAYEMS" rel="noopener noreferrer">PAYEMS</a> (nonfarm payrolls); <a href="https://fred.stlouisfed.org/series/UNRATE" rel="noopener noreferrer">UNRATE</a>'),
            ("Also see", '<a href="unemployment-rate.html">Unemployment rate</a>, <a href="jolts.html">JOLTS</a>'),
        ],
        "lede": "“Jobs report” is shorthand for BLS The Employment Situation. Headlines usually lead with nonfarm payroll change and the unemployment rate. Those come from two different surveys.",
        "body_sections": f'''
<h2>How to read the jobs report</h2>
<p>Payroll employment (PAYEMS) counts jobs from employer surveys. The unemployment rate comes from the household survey. They can diverge for a month without either series being “wrong.” Revisions to prior months are normal; read the change and the revision together.</p>
<h2>Latest figure (sourced)</h2>
<p>FRED <a href="{FIGURES['PAYEMS']['url']}" rel="noopener noreferrer">PAYEMS</a> for {FIGURES['PAYEMS']['period']} is {FIGURES['PAYEMS']['level']} ({FIGURES['PAYEMS']['mom']}). Retrieved {RETRIEVED}.</p>
<p>Unemployment rate: see the <a href="unemployment-rate.html">unemployment rate</a> page.</p>
''',
        "faqs": [
            ("What is nonfarm payrolls?", "Total nonfarm payroll employment from the BLS establishment survey, charted on FRED as PAYEMS."),
            ("When does the jobs report release?", "Typically the first Friday of each month in The Employment Situation."),
        ],
        "sources": [
            ('BLS CES', 'https://www.bls.gov/ces/'),
            ('FRED PAYEMS', FIGURES['PAYEMS']['url']),
        ],
    }
)

add_indicator(
    {
        "slug": "gdp",
        "name": "GDP",
        "h1": "What is GDP and how do you read a GDP release?",
        "title": "GDP: what it measures, who publishes it, and how to read it | Simple Macro Guide",
        "description": "US GDP from BEA: what it measures, advance/second/third estimates, FRED GDPC1 and A191RL1Q225SBEA, and how to read growth rates.",
        "image": "explainers-nominal-vs-real-gdp-factory.webp",
        "alt": "A quiet factory floor with empty workbenches",
        "facts": [
            ("What it measures", "Market value of final goods and services produced in a country in a period. Real GDP removes price changes."),
            ("Who publishes it (US)", '<a href="https://www.bea.gov/data/gdp/gross-domestic-product" rel="noopener noreferrer">BEA</a>'),
            ("Release schedule", "Quarterly, with advance, second, and third estimates on a published BEA calendar."),
            ("Primary FRED series", '<a href="https://fred.stlouisfed.org/series/GDPC1" rel="noopener noreferrer">GDPC1</a> (real GDP level); <a href="https://fred.stlouisfed.org/series/A191RL1Q225SBEA" rel="noopener noreferrer">A191RL1Q225SBEA</a> (quarterly growth, SAAR)'),
            ("Also see", '<a href="../explainers/nominal-vs-real-gdp.html">Nominal vs real GDP</a>, <a href="../explainers/bea-vs-ons-gdp.html">BEA vs ONS GDP</a>'),
        ],
        "lede": "GDP is the headline measure of output. Reading a release means knowing whether you are looking at a level, a quarterly annualized growth rate, or a year over year comparison, and which estimate vintage you have.",
        "body_sections": f'''
<h2>How to read a GDP print</h2>
<p>US headlines usually quote the seasonally adjusted annual rate of real GDP growth for the quarter. FRED series A191RL1Q225SBEA carries that growth rate. GDPC1 is the real GDP level in chained dollars. For UK comparisons, start with the <a href="../explainers/bea-vs-ons-gdp.html">BEA versus ONS</a> explainer rather than forcing one number across countries.</p>
<h2>Latest figure (sourced)</h2>
<p>FRED <a href="{FIGURES['A191RL1Q225SBEA']['url']}" rel="noopener noreferrer">A191RL1Q225SBEA</a> for {FIGURES['A191RL1Q225SBEA']['period']} is {FIGURES['A191RL1Q225SBEA']['level']} (percent change from preceding quarter, SAAR). Real GDP level <a href="{FIGURES['GDPC1']['url']}" rel="noopener noreferrer">GDPC1</a> is {FIGURES['GDPC1']['level']} billion chained 2017 dollars. Retrieved {RETRIEVED}.</p>
''',
        "faqs": [
            ("Who publishes US GDP?", "The Bureau of Economic Analysis."),
            ("What FRED series is quarterly real GDP growth?", "A191RL1Q225SBEA."),
        ],
        "sources": [
            ('BEA GDP', 'https://www.bea.gov/data/gdp/gross-domestic-product'),
            ('FRED A191RL1Q225SBEA', FIGURES['A191RL1Q225SBEA']['url']),
            ('FRED GDPC1', FIGURES['GDPC1']['url']),
        ],
    }
)

add_indicator(
    {
        "slug": "ppi",
        "name": "PPI",
        "h1": "What is the PPI and how do you read it?",
        "title": "PPI: what it measures, who publishes it, and how to read it | Simple Macro Guide",
        "description": "Producer Price Index from BLS: what it measures, release schedule, FRED PPIACO, and how it differs from CPI.",
        "image": "explainers-supply-shocks-desk.webp",
        "alt": "A wooden desk with notebooks and a supply sketch",
        "facts": [
            ("What it measures", "Selling prices received by domestic producers for their output."),
            ("Who publishes it", '<a href="https://www.bls.gov/ppi/" rel="noopener noreferrer">BLS</a>'),
            ("Release schedule", "Monthly (see the BLS PPI release calendar)."),
            ("Primary FRED series", '<a href="https://fred.stlouisfed.org/series/PPIACO" rel="noopener noreferrer">PPIACO</a> (all commodities) plus many industry and final demand series'),
            ("Also see", '<a href="cpi.html">CPI</a>, <a href="core-pce.html">Core PCE</a>'),
        ],
        "lede": "The Producer Price Index tracks prices from the seller side. It is not a consumer basket. Readers use it as an upstream price signal, not as a household inflation rate.",
        "body_sections": f'''
<h2>How to read PPI</h2>
<p>BLS publishes several PPI concepts (final demand, intermediate demand, commodities). On FRED, confirm the series title before comparing to CPI. Year over year percent changes are the usual inflation style readout; month to month moves can be sharp for commodities.</p>
<h2>Latest figure (sourced)</h2>
<p>FRED <a href="{FIGURES['PPIACO']['url']}" rel="noopener noreferrer">PPIACO</a> for {FIGURES['PPIACO']['period']} is index {FIGURES['PPIACO']['level']}, year over year {FIGURES['PPIACO']['yoy']} versus November 2025. Retrieved {RETRIEVED}.</p>
''',
        "faqs": [
            ("Is PPI the same as CPI?", "No. PPI is producer selling prices; CPI is consumer out of pocket prices."),
            ("Who publishes PPI?", "The Bureau of Labor Statistics."),
        ],
        "sources": [
            ('BLS PPI', 'https://www.bls.gov/ppi/'),
            ('FRED PPIACO', FIGURES['PPIACO']['url']),
        ],
    }
)

add_indicator(
    {
        "slug": "retail-sales",
        "name": "Retail sales",
        "h1": "What are retail sales and how do you read the release?",
        "title": "Retail sales: what they measure, who publishes them, and how to read them | Simple Macro Guide",
        "description": "US advance monthly retail sales from Census: what they measure, schedule, FRED RSXFS, and how to read the print.",
        "image": "explainers-keynesian-cross-cart.webp",
        "alt": "An empty shopping cart in a quiet aisle",
        "facts": [
            ("What it measures", "Sales at retail and food service establishments (advance monthly estimate)."),
            ("Who publishes it", '<a href="https://www.census.gov/retail/index.html" rel="noopener noreferrer">US Census Bureau</a>'),
            ("Release schedule", "Monthly advance estimate (see the Census release schedule)."),
            ("Primary FRED series", '<a href="https://fred.stlouisfed.org/series/RSXFS" rel="noopener noreferrer">RSXFS</a> (advance real retail and food services)'),
            ("Also see", '<a href="gdp.html">GDP</a>, <a href="cpi.html">CPI</a>'),
        ],
        "lede": "Retail sales track spending at stores and food services. The advance print is early and revisable. It is a demand signal, not a full consumption measure like PCE.",
        "body_sections": f'''
<h2>How to read retail sales</h2>
<p>Check whether the series is nominal or real, and whether autos are included. Month to month percent changes are the usual headline; year over year smooths some noise. Pair with CPI when you care about volumes versus prices.</p>
<h2>Latest figure (sourced)</h2>
<p>FRED <a href="{FIGURES['RSXFS']['url']}" rel="noopener noreferrer">RSXFS</a> for {FIGURES['RSXFS']['period']} is {FIGURES['RSXFS']['level']} (millions of dollars, seasonally adjusted). Year over year versus November 2025 is {FIGURES['RSXFS']['yoy']}. Retrieved {RETRIEVED}.</p>
''',
        "faqs": [
            ("Who publishes US retail sales?", "The US Census Bureau."),
            ("Which FRED series is common for the advance print?", "RSXFS for advance real retail and food services sales."),
        ],
        "sources": [
            ('Census retail', 'https://www.census.gov/retail/index.html'),
            ('FRED RSXFS', FIGURES['RSXFS']['url']),
        ],
    }
)

add_indicator(
    {
        "slug": "jolts",
        "name": "JOLTS",
        "h1": "What is JOLTS and how do you read job openings?",
        "title": "JOLTS job openings: what they measure, who publishes them, how to read them | Simple Macro Guide",
        "description": "JOLTS job openings from BLS: what the survey measures, release schedule, FRED JTSJOL, and how to read openings with unemployment.",
        "image": "explainers-beveridge-curve-main-street.webp",
        "alt": "A quiet main street with empty storefronts",
        "facts": [
            ("What it measures", "Job openings, hires, and separations from the Job Openings and Labor Turnover Survey."),
            ("Who publishes it", '<a href="https://www.bls.gov/jlt/" rel="noopener noreferrer">BLS</a>'),
            ("Release schedule", "Monthly, usually with a longer lag than the jobs report."),
            ("Primary FRED series", '<a href="https://fred.stlouisfed.org/series/JTSJOL" rel="noopener noreferrer">JTSJOL</a> (job openings)'),
            ("Also see", '<a href="jobs-report.html">Jobs report</a>, <a href="../explainers/beveridge-curve.html">Beveridge curve</a>'),
        ],
        "lede": "JOLTS is the BLS survey of openings, hires, and quits. Job openings are the usual headline. They arrive later than payrolls, so do not treat them as the same week’s labor market.",
        "body_sections": f'''
<h2>How to read JOLTS</h2>
<p>Openings are a stock; hires and quits are flows. The ratio of openings to unemployed workers is a tightness gauge used in Beveridge curve discussions. See the <a href="../explainers/beveridge-curve.html">Beveridge curve explainer</a>.</p>
<h2>Latest figure (sourced)</h2>
<p>FRED <a href="{FIGURES['JTSJOL']['url']}" rel="noopener noreferrer">JTSJOL</a> for {FIGURES['JTSJOL']['period']} is {FIGURES['JTSJOL']['level']}. Retrieved {RETRIEVED}.</p>
''',
        "faqs": [
            ("What does JOLTS stand for?", "Job Openings and Labor Turnover Survey, published by BLS."),
            ("Which FRED series is total job openings?", "JTSJOL."),
        ],
        "sources": [
            ('BLS JOLTS', 'https://www.bls.gov/jlt/'),
            ('FRED JTSJOL', FIGURES['JTSJOL']['url']),
        ],
    }
)

add_indicator(
    {
        "slug": "industrial-production",
        "name": "Industrial production",
        "h1": "What is industrial production and how do you read it?",
        "title": "Industrial production: what it measures, who publishes it, how to read it | Simple Macro Guide",
        "description": "US Industrial Production Index from the Federal Reserve: what it covers, schedule, FRED INDPRO, and how to read it.",
        "image": "explainers-potential-gdp-warehouse.webp",
        "alt": "An empty warehouse aisle",
        "facts": [
            ("What it measures", "Real output of manufacturing, mining, and electric and gas utilities."),
            ("Who publishes it", '<a href="https://www.federalreserve.gov/releases/g17/" rel="noopener noreferrer">Federal Reserve (G.17)</a>'),
            ("Release schedule", "Monthly G.17 release."),
            ("Primary FRED series", '<a href="https://fred.stlouisfed.org/series/INDPRO" rel="noopener noreferrer">INDPRO</a>'),
            ("Also see", '<a href="gdp.html">GDP</a>, <a href="retail-sales.html">Retail sales</a>'),
        ],
        "lede": "Industrial production is a Fed index of factory, mine, and utility output. It is narrower than GDP but arrives on a monthly cadence useful for cycle watching.",
        "body_sections": f'''
<h2>How to read industrial production</h2>
<p>INDPRO is an index level. Use percent change from a year ago or month to month for growth style readouts. Capacity utilization is a related G.17 concept on separate FRED series.</p>
<h2>Latest figure (sourced)</h2>
<p>FRED <a href="{FIGURES['INDPRO']['url']}" rel="noopener noreferrer">INDPRO</a> for {FIGURES['INDPRO']['period']} is {FIGURES['INDPRO']['level']}, year over year {FIGURES['INDPRO']['yoy']} versus November 2025. Retrieved {RETRIEVED}.</p>
''',
        "faqs": [
            ("Who publishes industrial production?", "The Federal Reserve Board in the G.17 release."),
            ("What is the FRED ticker?", "INDPRO."),
        ],
        "sources": [
            ('Fed G.17', 'https://www.federalreserve.gov/releases/g17/'),
            ('FRED INDPRO', FIGURES['INDPRO']['url']),
        ],
    }
)

add_indicator(
    {
        "slug": "housing-starts",
        "name": "Housing starts",
        "h1": "What are housing starts and how do you read them?",
        "title": "Housing starts: what they measure, who publishes them, how to read them | Simple Macro Guide",
        "description": "US housing starts from Census: what they measure, release schedule, FRED HOUST, and how to read the annual rate.",
        "image": "countries-container-port.webp",
        "alt": "Shipping containers stacked at a port",
        "facts": [
            ("What it measures", "New residential construction starts, usually quoted as a seasonally adjusted annual rate."),
            ("Who publishes it", '<a href="https://www.census.gov/construction/nrc/" rel="noopener noreferrer">US Census Bureau</a> (New Residential Construction)'),
            ("Release schedule", "Monthly."),
            ("Primary FRED series", '<a href="https://fred.stlouisfed.org/series/HOUST" rel="noopener noreferrer">HOUST</a>'),
            ("Also see", '<a href="gdp.html">GDP</a>, <a href="industrial-production.html">Industrial production</a>'),
        ],
        "lede": "Housing starts count new residential construction getting underway. The headline is usually an annualized rate, so do not treat one month’s print as the number of homes started that month alone.",
        "body_sections": f'''
<h2>How to read housing starts</h2>
<p>HOUST on FRED is a seasonally adjusted annual rate in thousands of units. Building permits and housing completions are sibling series in the same Census program. Month to month swings are large; look at the level and the trend.</p>
<h2>Latest figure (sourced)</h2>
<p>FRED <a href="{FIGURES['HOUST']['url']}" rel="noopener noreferrer">HOUST</a> for {FIGURES['HOUST']['period']} is {FIGURES['HOUST']['level']} (seasonally adjusted annual rate). Retrieved {RETRIEVED}.</p>
''',
        "faqs": [
            ("Who publishes housing starts?", "The US Census Bureau in New Residential Construction."),
            ("What is the FRED ticker?", "HOUST."),
        ],
        "sources": [
            ('Census New Residential Construction', 'https://www.census.gov/construction/nrc/'),
            ('FRED HOUST', FIGURES['HOUST']['url']),
        ],
    }
)


def write_indicator(spec: dict):
    slug = spec["slug"]
    url = f"https://simplemacroguide.com/indicators/{slug}.html"
    img = f"https://simplemacroguide.com/images/{spec['image']}"
    faqs = spec.get("faqs") or []
    facts = fact_box(spec["facts"])
    faq_html = ""
    if faqs:
        faq_html = '<h2 id="faq">Frequently asked questions</h2>\n' + "\n".join(
            f"<h3>{q}</h3>\n<p>{a}</p>" for q, a in faqs
        )
    sources = "<ul>\n" + "\n".join(
        f'<li><a href="{u}" rel="noopener noreferrer">{t}</a> (retrieved {RETRIEVED})</li>'
        for t, u in spec["sources"]
    ) + "\n</ul>"
    related = '''<div class="compare-box">
<h2>Related indicator lookups</h2>
<ul>
<li><a href="./">All indicators</a></li>
<li><a href="../countries/us.html">United States key indicators</a></li>
<li><a href="../sources/">Primary source directory</a></li>
</ul>
</div>'''
    body = f'''<div class="wrap">
<article class="narrow">
<nav class="breadcrumbs" aria-label="Breadcrumb">
<ol>
<li><a href="../">Home</a></li>
<li><a href="./">Indicators</a></li>
<li aria-current="page">{spec["name"]}</li>
</ol>
</nav>
<header class="hero" style="border:none;margin:0;padding-bottom:0">
<h1>{spec["h1"]}</h1>
<p class="article-meta">Indicator lookup · Educational only · Updated {RETRIEVED}</p>
</header>
<figure class="article-photo">
<img src="../images/{spec["image"]}" alt="{spec["alt"]}" width="1280" height="720" loading="eager" fetchpriority="high" decoding="async">
<figcaption>Illustrative AI generated photo <a class="src" href="../image-policy/">Source</a></figcaption>
</figure>
<div class="article-body">
<p>{spec["lede"]}</p>
{facts}
{spec["body_sections"]}
{related}
{faq_html}
<h2>Sources</h2>
{sources}
<p class="photo-note">Figures above are taken from the cited FRED series CSV history and dated {RETRIEVED}. This page is not a forecast and not investment advice.</p>
</div>
</article>
</div>'''
    html = page_shell(
        title=spec["title"],
        description=spec["description"],
        canonical=url,
        og_image=img,
        og_alt=spec["alt"],
        prefix="../",
        current_nav="Indicators",
        body=body,
        json_ld=article_ld(spec["h1"], spec["description"], url, img, spec["name"], faqs),
    )
    (ROOT / "indicators" / f"{slug}.html").write_text(html, encoding="utf-8")
    print("wrote", slug)


def write_indicators_index():
    cards = "\n".join(
        f'<article class="card"><h3><a href="{s["slug"]}.html">{s["name"]}</a></h3><p>{s["description"].split(":")[0] if ":" in s["description"] else s["name"]}.</p></article>'
        for s in INDICATORS
    )
    body = f'''<div class="wrap">
<section class="hero">
<figure class="page-banner">
<img src="../images/explainers-indicators-desk.webp" alt="A desk with charts and notebooks for economic indicators" width="1280" height="720" loading="eager" fetchpriority="high" decoding="async">
<figcaption>Illustrative AI generated photo <a class="src" href="../image-policy/">Source</a></figcaption>
</figure>
<h1>Economic indicator lookup</h1>
<p class="lede">One structured page per indicator: what it measures, who publishes it, the release schedule, and how to read it on BLS, BEA, and FRED. Evergreen reference, not a forecast desk.</p>
</section>
<div class="card-grid">
{cards}
</div>
<div class="callout">
<strong>Primary sources.</strong>
<a href="https://www.bls.gov/" rel="noopener noreferrer">BLS</a> ·
<a href="https://www.bea.gov/" rel="noopener noreferrer">BEA</a> ·
<a href="https://fred.stlouisfed.org/" rel="noopener noreferrer">FRED</a> ·
<a href="../countries/">Country key indicator hubs</a>
</div>
</div>'''
    html = page_shell(
        title="Economic indicators lookup | Simple Macro Guide",
        description="Lookup pages for CPI, core PCE, unemployment, GDP, the jobs report, PPI, retail sales, and more: what each measures, who publishes it, and how to read it.",
        canonical="https://simplemacroguide.com/indicators/",
        og_image="https://simplemacroguide.com/images/explainers-indicators-desk.webp",
        og_alt="A desk with charts and notebooks for economic indicators",
        prefix="../",
        current_nav="Indicators",
        body=body,
        json_ld=[{
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": "Economic indicator lookup",
            "url": "https://simplemacroguide.com/indicators/",
            "publisher": ORG,
        }],
    )
    (ROOT / "indicators" / "index.html").write_text(html, encoding="utf-8")
    print("wrote indicators index")


COUNTRIES = [
    {
        "slug": "us",
        "name": "United States",
        "h1": "United States: key economic indicators",
        "description": "US key indicator map: CPI, core PCE, jobs report, GDP, PPI, retail sales, with BLS, BEA, and FRED links.",
        "lede": "A lookup hub for the US releases most readers meet in headlines. Each card links to a structured indicator page and to the primary publisher.",
        "rows": [
            ("CPI", "indicators/cpi.html", "BLS", "https://www.bls.gov/cpi/"),
            ("Core PCE", "indicators/core-pce.html", "BEA", "https://www.bea.gov/"),
            ("Unemployment rate", "indicators/unemployment-rate.html", "BLS", "https://www.bls.gov/cps/"),
            ("Jobs report / nonfarm payrolls", "indicators/jobs-report.html", "BLS", "https://www.bls.gov/ces/"),
            ("GDP", "indicators/gdp.html", "BEA", "https://www.bea.gov/data/gdp/gross-domestic-product"),
            ("PPI", "indicators/ppi.html", "BLS", "https://www.bls.gov/ppi/"),
            ("Retail sales", "indicators/retail-sales.html", "Census", "https://www.census.gov/retail/index.html"),
            ("JOLTS openings", "indicators/jolts.html", "BLS", "https://www.bls.gov/jlt/"),
            ("Industrial production", "indicators/industrial-production.html", "Federal Reserve", "https://www.federalreserve.gov/releases/g17/"),
            ("Housing starts", "indicators/housing-starts.html", "Census", "https://www.census.gov/construction/nrc/"),
        ],
        "agencies": '''<ul class="source-list">
<li><a href="https://fred.stlouisfed.org/" rel="noopener noreferrer">FRED (St. Louis Fed)</a></li>
<li><a href="https://www.bea.gov/" rel="noopener noreferrer">BEA</a></li>
<li><a href="https://www.bls.gov/" rel="noopener noreferrer">BLS</a></li>
<li><a href="https://www.census.gov/" rel="noopener noreferrer">Census Bureau</a></li>
<li><a href="https://www.federalreserve.gov/" rel="noopener noreferrer">Federal Reserve</a></li>
</ul>''',
    },
    {
        "slug": "uk",
        "name": "United Kingdom",
        "h1": "United Kingdom: key economic indicators",
        "description": "UK key indicator map: CPI/CPIH, GDP, labour market, with ONS and Bank of England pathways plus FRED where available.",
        "lede": "UK macro releases centre on the Office for National Statistics and the Bank of England. This hub lists the key series and where to read them. We do not invent UK prints; open ONS for the latest.",
        "rows": [
            ("CPI / CPIH", None, "ONS", "https://www.ons.gov.uk/economy/inflationandpriceindices"),
            ("GDP", None, "ONS", "https://www.ons.gov.uk/economy/grossdomesticproductgdp"),
            ("Labour market", None, "ONS", "https://www.ons.gov.uk/employmentandlabourmarket"),
            ("Producer prices", None, "ONS", "https://www.ons.gov.uk/economy/inflationandpriceindices"),
            ("Retail sales", None, "ONS", "https://www.ons.gov.uk/businessindustryandtrade/retailindustry"),
            ("Bank Rate", None, "Bank of England", "https://www.bankofengland.co.uk/monetary-policy/the-interest-rate-bank-rate"),
        ],
        "agencies": '''<ul class="source-list">
<li><a href="https://www.ons.gov.uk/" rel="noopener noreferrer">Office for National Statistics</a></li>
<li><a href="https://www.bankofengland.co.uk/" rel="noopener noreferrer">Bank of England</a></li>
<li><a href="https://fred.stlouisfed.org/" rel="noopener noreferrer">FRED</a> (selected UK series)</li>
<li><a href="../explainers/bea-vs-ons-gdp.html">BEA versus ONS GDP explainer</a></li>
</ul>''',
        "extra": "<p>For US CPI and PCE literacy that UK readers often compare against, start with the <a href=\"../indicators/cpi.html\">CPI</a> and <a href=\"../indicators/core-pce.html\">core PCE</a> lookup pages, then read the caveats on cross country comparison.</p>",
    },
    {
        "slug": "euro-area",
        "name": "Euro area",
        "h1": "Euro area: key economic indicators",
        "description": "Euro area key indicators: HICP, GDP, unemployment, with Eurostat and ECB pathways.",
        "lede": "Euro area headlines usually lead with HICP inflation, GDP, and unemployment from Eurostat, plus ECB policy rates. Open the agency pages for current prints; this hub maps what to look up.",
        "rows": [
            ("HICP inflation", None, "Eurostat", "https://ec.europa.eu/eurostat/web/hicp"),
            ("GDP", None, "Eurostat", "https://ec.europa.eu/eurostat/web/national-accounts"),
            ("Unemployment", None, "Eurostat", "https://ec.europa.eu/eurostat/web/labour-market"),
            ("ECB policy rates", None, "ECB", "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/key_ecb_interest_rates/html/index.en.html"),
        ],
        "agencies": '''<ul class="source-list">
<li><a href="https://ec.europa.eu/eurostat" rel="noopener noreferrer">Eurostat</a></li>
<li><a href="https://www.ecb.europa.eu/" rel="noopener noreferrer">European Central Bank</a></li>
<li><a href="https://fred.stlouisfed.org/" rel="noopener noreferrer">FRED</a></li>
</ul>''',
    },
    {
        "slug": "japan",
        "name": "Japan",
        "h1": "Japan: key economic indicators",
        "description": "Japan key indicators: CPI, GDP, labour market, with Statistics Bureau, Cabinet Office, and Bank of Japan pathways.",
        "lede": "Japan’s statistical system splits CPI, GDP, and labour data across agencies. Use this map to reach the right publisher before comparing a print with US CPI or GDP.",
        "rows": [
            ("CPI", None, "Statistics Bureau", "https://www.stat.go.jp/english/data/cpi/index.html"),
            ("GDP", None, "Cabinet Office", "https://www.esri.cao.go.jp/en/sna/sokuhou/sokuhou_top.html"),
            ("Labour force survey", None, "Statistics Bureau", "https://www.stat.go.jp/english/data/roudou/index.html"),
            ("Policy rate", None, "Bank of Japan", "https://www.boj.or.jp/en/"),
        ],
        "agencies": '''<ul class="source-list">
<li><a href="https://www.stat.go.jp/english/" rel="noopener noreferrer">Statistics Bureau of Japan</a></li>
<li><a href="https://www.cao.go.jp/index-e.html" rel="noopener noreferrer">Cabinet Office</a></li>
<li><a href="https://www.boj.or.jp/en/" rel="noopener noreferrer">Bank of Japan</a></li>
<li><a href="https://fred.stlouisfed.org/" rel="noopener noreferrer">FRED</a></li>
</ul>''',
    },
    {
        "slug": "canada",
        "name": "Canada",
        "h1": "Canada: key economic indicators",
        "description": "Canada key indicators: CPI, GDP, labour force, with Statistics Canada and Bank of Canada pathways.",
        "lede": "Statistics Canada publishes CPI, GDP, and the Labour Force Survey. The Bank of Canada sets the policy rate. This hub points to those primaries.",
        "rows": [
            ("CPI", None, "Statistics Canada", "https://www.statcan.gc.ca/en/subjects-start/prices_and_price_indexes/consumer_price_indexes"),
            ("GDP", None, "Statistics Canada", "https://www.statcan.gc.ca/en/subjects-start/economy"),
            ("Labour Force Survey", None, "Statistics Canada", "https://www.statcan.gc.ca/en/subjects-start/labour"),
            ("Policy rate", None, "Bank of Canada", "https://www.bankofcanada.ca/core-functions/monetary-policy/key-interest-rate/"),
        ],
        "agencies": '''<ul class="source-list">
<li><a href="https://www.statcan.gc.ca/" rel="noopener noreferrer">Statistics Canada</a></li>
<li><a href="https://www.bankofcanada.ca/" rel="noopener noreferrer">Bank of Canada</a></li>
<li><a href="https://fred.stlouisfed.org/" rel="noopener noreferrer">FRED</a></li>
</ul>''',
    },
    {
        "slug": "china",
        "name": "China",
        "h1": "China: key economic indicators",
        "description": "China key indicators: CPI, GDP, industrial production pathways via NBS, with caution on cross country comparison.",
        "lede": "China’s National Bureau of Statistics publishes CPI, GDP, and industrial production. Treat definitions and revision practices as country specific; do not force a US series label onto a China print.",
        "rows": [
            ("CPI", None, "NBS", "https://www.stats.gov.cn/english/"),
            ("GDP", None, "NBS", "https://www.stats.gov.cn/english/"),
            ("Industrial production", None, "NBS", "https://www.stats.gov.cn/english/"),
        ],
        "agencies": '''<ul class="source-list">
<li><a href="https://www.stats.gov.cn/english/" rel="noopener noreferrer">National Bureau of Statistics of China</a></li>
<li><a href="https://fred.stlouisfed.org/" rel="noopener noreferrer">FRED</a> (selected series)</li>
<li><a href="https://data.worldbank.org/country/china" rel="noopener noreferrer">World Bank: China</a></li>
</ul>''',
    },
    {
        "slug": "germany",
        "name": "Germany",
        "h1": "Germany: key economic indicators",
        "description": "Germany key indicators: CPI, GDP, labour market, with Destatis and Bundesbank pathways, plus euro area HICP context.",
        "lede": "Destatis publishes German CPI, GDP, and labour statistics. For euro area inflation comparisons, also use Eurostat HICP. This hub maps both layers.",
        "rows": [
            ("CPI / national inflation", None, "Destatis", "https://www.destatis.de/EN/Themes/Economy/Prices/Consumer-Price-Index/_node.html"),
            ("GDP", None, "Destatis", "https://www.destatis.de/EN/Themes/Economy/National-Accounts-Domestic-Product/_node.html"),
            ("Labour market", None, "Destatis", "https://www.destatis.de/EN/Themes/Labour/_node.html"),
            ("Euro area HICP context", "countries/euro-area.html", "Eurostat", "https://ec.europa.eu/eurostat/web/hicp"),
        ],
        "agencies": '''<ul class="source-list">
<li><a href="https://www.destatis.de/EN/Home/_node.html" rel="noopener noreferrer">Destatis</a></li>
<li><a href="https://www.bundesbank.de/en" rel="noopener noreferrer">Deutsche Bundesbank</a></li>
<li><a href="euro-area.html">Euro area hub</a></li>
</ul>''',
    },
]


def write_country(spec: dict):
    rows_html = []
    for name, local, agency, agency_url in spec["rows"]:
        if local:
            link = f'<a href="../{local}">{name}</a>' if not local.startswith("countries/") else f'<a href="{local.split("/",1)[1]}">{name}</a>'
            if local.startswith("indicators/"):
                link = f'<a href="../{local}">{name}</a>'
            elif local.startswith("countries/"):
                link = f'<a href="{local.split("/",1)[1]}">{name}</a>'
        else:
            link = name
        rows_html.append(
            f'<tr><td>{link}</td><td><a href="{agency_url}" rel="noopener noreferrer">{agency}</a></td></tr>'
        )
    table = f'''<div class="table-scroll"><table class="stat-table">
<thead><tr><th>Indicator</th><th>Primary publisher</th></tr></thead>
<tbody>
{''.join(rows_html)}
</tbody>
</table></div>'''
    extra = spec.get("extra", "")
    body = f'''<div class="wrap narrow">
<article>
<nav class="breadcrumbs" aria-label="Breadcrumb">
<ol>
<li><a href="../">Home</a></li>
<li><a href="./">Countries</a></li>
<li aria-current="page">{spec["name"]}</li>
</ol>
</nav>
<header class="hero" style="border:none;margin:0;padding-bottom:0">
<h1>{spec["h1"]}</h1>
<p class="article-meta">Country key indicators · Educational orientation · Verify live figures at the source · Updated {RETRIEVED}</p>
</header>
<figure class="article-photo">
<img src="../images/countries-container-port.webp" alt="Shipping containers stacked at a port, with cranes and a cargo ship" width="1280" height="720" loading="eager" fetchpriority="high" decoding="async">
<figcaption>Illustrative AI generated photo <a class="src" href="../image-policy/">Source</a></figcaption>
</figure>
<div class="article-body">
<p>{spec["lede"]}</p>
<h2>Key indicators</h2>
{table}
<h2>Where to look up numbers</h2>
{spec["agencies"]}
{extra}
<p>This page does not invent live statistics. Open the publisher links for the current print, and use FRED when a series is mirrored there.</p>
</div>
</article>
</div>'''
    url = f"https://simplemacroguide.com/countries/{spec['slug']}.html"
    html = page_shell(
        title=f"{spec['name']} key economic indicators | Simple Macro Guide",
        description=spec["description"],
        canonical=url,
        og_image="https://simplemacroguide.com/images/countries-container-port.webp",
        og_alt="Shipping containers stacked at a port, with cranes and a cargo ship",
        prefix="../",
        current_nav="Countries",
        body=body,
        json_ld=[{
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": spec["h1"],
            "description": spec["description"],
            "url": url,
            "datePublished": PUBLISHED,
            "dateModified": MODIFIED,
            "author": ORG,
            "publisher": ORG,
            "about": {"@type": "Thing", "name": spec["name"]},
        }],
    )
    (ROOT / "countries" / f"{spec['slug']}.html").write_text(html, encoding="utf-8")
    print("wrote country", spec["slug"])


def write_countries_index():
    cards = "\n".join(
        f'<article class="card"><h3><a href="{c["slug"]}.html">{c["name"]}</a></h3><p>{c["description"]}</p></article>'
        for c in COUNTRIES
    )
    body = f'''<div class="wrap">
<section class="hero">
<figure class="page-banner">
<img src="../images/countries-container-port.webp" alt="Shipping containers stacked at a port, with cranes and a cargo ship" width="1280" height="720" loading="eager" fetchpriority="high" decoding="async">
<figcaption>Illustrative AI generated photo <a class="src" href="../image-policy/">Source</a></figcaption>
</figure>
<h1>Country key indicator hubs</h1>
<p class="lede">One page per country or area for the indicators that dominate local headlines, with links to the national statistical office, central bank, and (for the US) our indicator lookup cards.</p>
</section>
<div class="card-grid">
{cards}
</div>
</div>'''
    html = page_shell(
        title="Countries: key economic indicators | Simple Macro Guide",
        description="Key economic indicator hubs for the US, UK, euro area, Japan, Canada, China, and Germany, linked to primary statistical agencies.",
        canonical="https://simplemacroguide.com/countries/",
        og_image="https://simplemacroguide.com/images/countries-container-port.webp",
        og_alt="Shipping containers stacked at a port",
        prefix="../",
        current_nav="Countries",
        body=body,
        json_ld=[{"@context": "https://schema.org", "@type": "CollectionPage", "name": "Country key indicator hubs", "url": "https://simplemacroguide.com/countries/", "publisher": ORG}],
    )
    (ROOT / "countries" / "index.html").write_text(html, encoding="utf-8")
    print("wrote countries index")


def write_redirect(path: Path, target: str, title: str):
    """GitHub Pages friendly redirect stub (canonical + meta refresh). PR lists Cloudflare 301s."""
    path.parent.mkdir(parents=True, exist_ok=True)
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<link rel="canonical" href="{target}">
<meta http-equiv="refresh" content="0;url={target}">
<meta name="robots" content="noindex">
<script>location.replace({json.dumps(target)});</script>
</head>
<body>
<p>This page has moved to <a href="{target}">{target}</a>.</p>
</body>
</html>
'''
    path.write_text(html, encoding="utf-8")
    print("redirect", path.relative_to(ROOT), "->", target)


def write_inflation_by_year():
    """Satisfy GSC demand for /data/us-inflation-rate-by-year without inventing a fake table."""
    body = f'''<div class="wrap">
<article class="narrow">
<nav class="breadcrumbs" aria-label="Breadcrumb">
<ol>
<li><a href="../">Home</a></li>
<li><a href="./">Data</a></li>
<li aria-current="page">US inflation rate by year</li>
</ol>
</nav>
<header class="hero" style="border:none;margin:0;padding-bottom:0">
<h1>US inflation rate by year: how to look it up</h1>
<p class="article-meta">Data lookup · FRED CPIAUCSL · Educational only · Updated {RETRIEVED}</p>
</header>
<div class="article-body">
<p>Readers searching for “US inflation rate by year” usually want annual CPI inflation. This page does not invent a year by year table. It shows how to pull the series from FRED so every figure stays sourced.</p>
{fact_box([
    ("What you want", "Annual or year over year CPI inflation for the United States."),
    ("Who publishes CPI", '<a href="https://www.bls.gov/cpi/" rel="noopener noreferrer">BLS</a>'),
    ("FRED series", '<a href="https://fred.stlouisfed.org/series/CPIAUCSL" rel="noopener noreferrer">CPIAUCSL</a>'),
    ("Related lookup", '<a href="../indicators/cpi.html">CPI indicator page</a>'),
])}
<h2>Steps on FRED</h2>
<ol>
<li>Open <a href="https://fred.stlouisfed.org/series/CPIAUCSL" rel="noopener noreferrer">CPIAUCSL</a>.</li>
<li>Change units to <strong>Percent Change from Year Ago</strong> for a year over year inflation rate.</li>
<li>For calendar year averages, use FRED’s edit graph tools to aggregate to annual frequency, or download the monthly CSV and average within each year.</li>
</ol>
<h2>Latest monthly print (sourced)</h2>
<p>As a current anchor, not an annual table: FRED CPIAUCSL for {FIGURES['CPIAUCSL']['period']} is index {FIGURES['CPIAUCSL']['level']}, year over year {FIGURES['CPIAUCSL']['yoy']} versus November 2025. Retrieved {RETRIEVED}.</p>
<p>For the full CPI lookup card, see <a href="../indicators/cpi.html">What is the CPI and how do you read it?</a>.</p>
<h2>Sources</h2>
<ul>
<li><a href="https://fred.stlouisfed.org/series/CPIAUCSL" rel="noopener noreferrer">FRED CPIAUCSL</a> (retrieved {RETRIEVED})</li>
<li><a href="https://www.bls.gov/cpi/" rel="noopener noreferrer">BLS CPI</a></li>
</ul>
</div>
</article>
</div>'''
    html = page_shell(
        title="US inflation rate by year: how to look it up on FRED | Simple Macro Guide",
        description="How to look up US inflation rate by year on FRED using CPIAUCSL, with a sourced latest monthly print. No invented annual table.",
        canonical="https://simplemacroguide.com/data/us-inflation-rate-by-year.html",
        og_image="https://simplemacroguide.com/images/topics-grocery-aisle.webp",
        og_alt="A grocery aisle with shelves of packaged food and price labels",
        prefix="../",
        current_nav="Indicators",
        body=body,
        json_ld=article_ld(
            "US inflation rate by year: how to look it up",
            "How to look up US inflation by year on FRED CPIAUCSL.",
            "https://simplemacroguide.com/data/us-inflation-rate-by-year.html",
            "https://simplemacroguide.com/images/topics-grocery-aisle.webp",
            "US inflation rate by year",
        ),
    )
    (ROOT / "data" / "us-inflation-rate-by-year.html").write_text(html, encoding="utf-8")
    # also extensionless style path used in GSC
    write_redirect(
        ROOT / "data" / "us-inflation-rate-by-year" / "index.html",
        "https://simplemacroguide.com/data/us-inflation-rate-by-year.html",
        "US inflation rate by year",
    )
    print("wrote us-inflation-rate-by-year")


def patch_nav_in_existing():
    """Update primary nav lists across existing HTML, leaving consent/analytics untouched."""
    # Match the old nav block loosely
    old_patterns = [
        re.compile(
            r'<nav class="site-nav" id="site-nav" aria-label="Primary">.*?</nav>',
            re.S,
        )
    ]
    for path in ROOT.rglob("*.html"):
        if "indicators" in path.parts and path.name != "index.html":
            # newly written already correct; still ok to skip generator outputs under indicators
            pass
        rel = path.relative_to(ROOT)
        text = path.read_text(encoding="utf-8")
        if 'id="site-nav"' not in text:
            continue
        # depth
        depth = len(rel.parts) - 1
        prefix = "../" * depth if depth else ""
        # detect current
        current = None
        if rel.parts[0] == "explainers":
            current = "Explainers"
        elif rel.parts[0] == "countries":
            current = "Countries"
        elif rel.parts[0] == "glossary":
            current = "Glossary"
        elif rel.parts[0] == "calculators":
            current = "Calculators"
        elif rel.parts[0] == "about":
            current = "About"
        elif rel.parts[0] == "faq":
            current = "FAQ"
        elif rel.parts[0] == "contact":
            current = "Contact"
        elif rel.parts[0] == "indicators":
            current = "Indicators"
        elif rel.name == "index.html" and depth == 0:
            current = "Home"
        new_nav = f'<nav class="site-nav" id="site-nav" aria-label="Primary">{nav_html(prefix, current)}</nav>'
        new_text, n = old_patterns[0].subn(new_nav, text, count=1)
        if n:
            path.write_text(new_text, encoding="utf-8")
    print("patched nav sitewide")


def add_css():
    css_path = ROOT / "css" / "styles.css"
    css = css_path.read_text(encoding="utf-8")
    if ".lookup-facts" in css:
        return
    css += '''

/* Structured indicator lookup facts */
.lookup-facts {
  display: grid;
  gap: 0.75rem;
  margin: 1.25rem 0 1.75rem;
  padding: 1rem 1.15rem;
  background: var(--paper-card);
  border: 1px solid var(--line);
  border-radius: var(--radius);
}
.lookup-facts > div {
  display: grid;
  grid-template-columns: minmax(7rem, 11rem) 1fr;
  gap: 0.5rem 1rem;
  padding-bottom: 0.65rem;
  border-bottom: 1px solid var(--line);
}
.lookup-facts > div:last-child {
  border-bottom: none;
  padding-bottom: 0;
}
.lookup-facts dt {
  margin: 0;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--ink-muted);
}
.lookup-facts dd {
  margin: 0;
  color: var(--ink);
}
@media (max-width: 560px) {
  .lookup-facts > div {
    grid-template-columns: 1fr;
    gap: 0.2rem;
  }
}
'''
    css_path.write_text(css, encoding="utf-8")
    print("added lookup-facts css")


def main():
    add_css()
    for spec in INDICATORS:
        write_indicator(spec)
    write_indicators_index()
    for c in COUNTRIES:
        write_country(c)
    write_countries_index()
    write_inflation_by_year()
    # Thin page redirects (listed in PR for true 301 at Cloudflare)
    write_redirect(
        ROOT / "topics" / "index.html",
        "https://simplemacroguide.com/indicators/",
        "Topics moved to Indicators",
    )
    write_redirect(
        ROOT / "topics" / "international-trade.html",
        "https://simplemacroguide.com/countries/",
        "International trade topic moved",
    )
    write_redirect(
        ROOT / "topics" / "monetary-fiscal.html",
        "https://simplemacroguide.com/indicators/",
        "Monetary and fiscal topic moved",
    )
    patch_nav_in_existing()
    # write redirect manifest for PR
    manifest = ROOT / "REBRAND_REDIRECTS.md"
    manifest.write_text(
        f'''# Rebrand redirects (configure as Cloudflare 301)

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

Generated {RETRIEVED}.
''',
        encoding="utf-8",
    )
    print("wrote REBRAND_REDIRECTS.md")


if __name__ == "__main__":
    main()
