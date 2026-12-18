'use strict';

const fs = require('fs');
const path = require('path');
const { globSync } = require('glob');
const { injectChromeIntoHtml, fileDepth } = require('./lib/inject-seo-chrome.js');

const ROOT = path.resolve(__dirname, '..');
const OG_DIMS = '    <meta property="og:image:width" content="1200">\n    <meta property="og:image:height" content="630">\n';
const DATE_MODIFIED = '2026-12-13';
const IBIA_URL = 'https://en.wikipedia.org/wiki/International_Betting_Integrity_Association';

const NOSCRIPT_NAV = `<noscript>
    <nav class="noscript-nav" aria-label="Site navigation">
        <a href="/">Home</a> · <a href="/slots">Slots</a> · <a href="/news/">News</a> · <a href="/about">About</a> · <a href="/privacy">Privacy</a> · <a href="/editorial-policy">Editorial policy</a>
    </nav>
</noscript>
`;

const NOSCRIPT_FOOTER = `<noscript>
    <footer class="noscript-footer" role="contentinfo">
        <nav aria-label="Site policies">
            <a href="/about">About</a> · <a href="/privacy">Privacy policy</a> · <a href="/editorial-policy">Editorial policy</a> · <a href="/terms">Terms</a> · <a href="/responsible-gambling">Responsible gambling</a> · <a href="mailto:support@longf88.com">Contact</a>
        </nav>
        <p>18+ only. Informational guides — registration and real-money play stay in authenticated LongFu88 apps. Partner links may earn commission.</p>
    </footer>
</noscript>
`;

const HUB_SCHEMA_NAMES = {
  'slots.html': 'LongFu88 slots playbook — how 940+ titles stay navigable',
  'licensing.html': 'Trust — what licences actually tell you',
  'help.html': 'Help centre — triage editorial vs LongFu88 live systems',
  'about.html': 'About longf88.com — why we publish granular LongFu88 intel',
  'editorial-policy.html': 'Editorial policy',
  'live-casino.html': 'LongFu88 live casino — HD squeeze rooms without desktop baggage',
  'sports-betting.html': 'LongFu88 sports betting — handicaps tethered to the casino wallet',
  'promotions.html': 'LongFu88 promotions unpacked — headline hype vs spreadsheets',
  'payments.html': 'LongFu88 cashier playbook — mirror how Southeast Asia actually pays',
  'responsible-gambling.html': 'Responsible gambling',
  'privacy.html': 'Privacy policy',
  'terms.html': 'Terms & conditions',
};

const HUB_ROOT_PAGES = new Set([
  'index.html',
  'slots.html',
  'live-casino.html',
  'sports-betting.html',
  'promotions.html',
  'payments.html',
  'licensing.html',
  'help.html',
  'about.html',
  'editorial-policy.html',
  'privacy.html',
  'terms.html',
  'responsible-gambling.html',
]);

const HUB_BYLINE =
  '<p class="page-byline">By <a href="/authors/" rel="author">LongFu88 Editorial Team</a> · <a href="/editorial-policy">Editorial standards</a></p>';

const PERSON_SCHEMA_BLOCK = `            {
                "@type": "Person",
                "@id": "https://longf88.com/#editorial-team",
                "name": "LongFu88 Editorial Team",
                "url": "https://longf88.com/authors/",
                "jobTitle": "Independent casino and sportsbook editors",
                "description": "Researchers who document LongFu88 slots, live casino, sportsbook and ASEAN payment rails for longf88.com.",
                "worksFor": { "@id": "https://longf88.com/#organization" }
            }`;

const META_DESCRIPTIONS = {
  'about.html':
    'Who writes longf88.com and how we keep LongFu88 slots, sports and payments guides independent. Editorial standards and corrections. 18+.',
  'editorial-policy.html':
    'How longf88.com researches LongFu88 guides — editorial independence, affiliate disclosure and corrections. 18+.',
  'promotions.html':
    'Decode LongFu88 welcome bonuses, wagering rules and VIP cashback before you opt in — compare headline hype with the fine print. 18+ only.',
  'privacy.html':
    'Privacy policy for longf88.com — what we collect on this editorial site, cookies, third-party links and how to contact us. 18+.',
  'licensing.html':
    'Verify LongFu88 licences, RNG lab certificates and regulator links yourself before you deposit real money. 18+.',
  'help.html':
    'LongFu88 help centre: accounts, payments and games — plus where to reach live operator support when needed. 18+.',
  'terms.html':
    'Plain-language terms for using longf88.com LongFu88 guides — informational only, no betting takes place here. 18+.',
};

function toJsonString(text) {
  return JSON.stringify(text).slice(1, -1);
}

function extractMetaDescription(html) {
  const multiline = html.match(/<meta name="description"\s*\n\s*content="([^"]+)"/);
  if (multiline) return multiline[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const single = html.match(/<meta name="description" content="([^"]+)"/);
  if (single) return single[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  return null;
}

function patchHubSchemaName(html, fileName) {
  const name = HUB_SCHEMA_NAMES[fileName];
  if (!name) return html;
  const escaped = toJsonString(name);
  return html.replace(
    /("@type":\s*"(?:WebPage|AboutPage)"[\s\S]*?"name":\s*")[^"]+(")/,
    `$1${escaped}$2`,
  );
}

function patchSchemaDescription(html, description) {
  if (!description) return html;
  const escaped = toJsonString(description);
  return html.replace(
    /("@type":\s*"(?:WebPage|AboutPage|CollectionPage)"[\s\S]*?"description":\s*")[^"]+(")/,
    `$1${escaped}$2`,
  );
}

function patchWebSiteDescription(html, description) {
  if (!description) return html;
  const escaped = toJsonString(description);
  return html.replace(
    /("@type":\s*"WebSite"[\s\S]*?"description":\s*")[^"]+(")/,
    `$1${escaped}$2`,
  );
}

function patchMetaDescription(html, fileName) {
  const desc = META_DESCRIPTIONS[fileName];
  if (!desc) return html;
  const escaped = desc.replace(/"/g, '&quot;');
  if (/<meta name="description"\s*\n\s*content="/.test(html)) {
    return html.replace(
      /(<meta name="description"\s*\n\s*content=")[^"]+(")/,
      `$1${escaped}$2`,
    );
  }
  return html.replace(
    /(<meta name="description" content=")[^"]+(")/,
    `$1${escaped}$2`,
  );
}

function patchDateModified(html) {
  if (!html.includes('"@type": "WebPage"') && !html.includes('"@type":"WebPage"')) {
    return html;
  }
  if (html.includes('"dateModified"')) {
    return html.replace(/"dateModified":\s*"[^"]+"/, `"dateModified": "${DATE_MODIFIED}"`);
  }
  return html.replace(
    /("@type":\s*"(?:WebPage|AboutPage|CollectionPage)"[\s\S]*?"inLanguage":\s*"en")/,
    `$1,\n                "dateModified": "${DATE_MODIFIED}"`,
  );
}

function patchSearchAction(html) {
  return html.replace(
    /https:\/\/longf88\.com\/news\?q=\{search_term_string\}/g,
    'https://longf88.com/news/?q={search_term_string}',
  );
}

/** Cloudflare Pages serves news/* as directories — canonical URLs use trailing slashes. */
function patchNewsLinks(html) {
  let out = html;
  out = out.replace(/href="\/news"/g, 'href="/news/"');
  out = out.replace(/href="(\/news\/[^"/]+)"/g, 'href="$1/"');
  out = out.replace(/https:\/\/longf88\.com\/news"/g, 'https://longf88.com/news/"');
  out = out.replace(/(https:\/\/longf88\.com\/news\/[^"/]+)"/g, '$1/"');
  return out;
}

function patchExistingHubByline(html) {
  return html.replace(
    /<p class="page-byline">By <a href="\/about">LongFu88 Editorial Team<\/a><\/p>/g,
    HUB_BYLINE,
  );
}

function patchPaymentsByline(html, fileName) {
  if (fileName !== 'payments.html' || html.includes('class="page-byline"')) return html;
  return html.replace(
    /(<p class="page-hero__summary">[\s\S]*?<\/p>)(\r?\n\s*<div class="eeat-callout")/,
    `$1\n                ${HUB_BYLINE}$2`,
  );
}

function patchHubByline(html, fileName) {
  if (!HUB_ROOT_PAGES.has(fileName) || html.includes('class="page-byline"')) {
    return html;
  }
  if (html.includes('class="page-hero__summary"')) {
    return html.replace(
      /(<p class="page-hero__summary">[\s\S]*?<\/p>)(\r?\n\s*<\/div>\r?\n\s*<\/header>)/,
      `$1\n                ${HUB_BYLINE}$2`,
    );
  }
  if (fileName === 'index.html' && html.includes('class="hero-home__note"')) {
    return html.replace(
      /(<p class="hero-home__note">[\s\S]*?<\/p>)(\r?\n\s*<\/div>\r?\n\s*<aside class="hero-home__visual")/,
      `$1\n                        ${HUB_BYLINE}$2`,
    );
  }
  return html;
}

function patchPersonSchema(html, fileName) {
  if (!HUB_ROOT_PAGES.has(fileName)) return html;
  if (html.includes('#editorial-team')) return html;
  if (html.includes('"@graph"')) {
    return html.replace(
      /("@graph":\s*\[\s*\n)/,
      `$1${PERSON_SCHEMA_BLOCK},\n`,
    );
  }
  if (html.includes('"@type": "WebPage"') || html.includes('"@type":"WebPage"')) {
    return html.replace(
      /(\s*)(<\/script>\s*\n<\/head>)/,
      `$1<script type="application/ld+json">\n    {\n        "@context": "https://schema.org",\n        "@type": "Person",\n        "@id": "https://longf88.com/#editorial-team",\n        "name": "LongFu88 Editorial Team",\n        "url": "https://longf88.com/about",\n        "worksFor": { "@id": "https://longf88.com/#organization" }\n    }\n    </script>\n$1$2`,
    );
  }
  return html;
}

function patchBrokenJsonLdScript(html) {
  const headEnd = html.indexOf('</head>');
  if (headEnd === -1) return html;
  const head = html.slice(0, headEnd);
  const tail = html.slice(headEnd);
  const headProbe = `${head}\n</head>`;
  const re =
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>|<script type="application\/ld\+json">([\s\S]*?)(?=<\/head>)/g;
  let fixedHead = head;
  let m;
  while ((m = re.exec(headProbe)) !== null) {
    if (m[2] !== undefined) {
      const insertAt = m.index + m[0].length;
      fixedHead =
        fixedHead.slice(0, insertAt) + '\n    </script>' + fixedHead.slice(insertAt);
      re.lastIndex = insertAt + 16;
    }
  }
  return fixedHead === head ? html : fixedHead + tail;
}

function patchPersonExpertiseFields(html) {
  if (!html.includes('#editorial-team') || html.includes('jobTitle')) return html;
  return html.replace(
    /("name": "LongFu88 Editorial Team",\s*\n\s*"url": "https:\/\/longf88\.com\/(?:about|authors\/)",)\s*\n(\s*"worksFor")/g,
    '$1\n      "jobTitle": "Independent casino and sportsbook editors",\n      "description": "Researchers who document LongFu88 slots, live casino, sportsbook and ASEAN payment rails for longf88.com.",\n$2',
  ).replace(
    /"url": "https:\/\/longf88\.com\/about"/g,
    '"url": "https://longf88.com/authors/"',
  );
}

function patchAuthorSchemaIds(html) {
  return html.replace(/#author-editorial/g, '#editorial-team');
}

function patchArticleBylines(html) {
  if (!html.includes('article-hero__byline')) return html;
  return html.replace(
    /<p class="article-hero__byline">By <a href="\/about">LongFu88 Editorial Team<\/a><\/p>/g,
    '<p class="article-hero__byline">By <a href="/authors/" rel="author">LongFu88 Editorial Team</a> · <a href="/editorial-policy">Editorial standards</a></p>',
  );
}

function patchMetaAuthorTag(html, rel) {
  if (html.includes('name="author"')) return html;
  if (!html.includes('class="blog-article"') && !rel.includes('authors/')) return html;
  return html.replace(
    /(<meta name="robots" content="index, follow">\r?\n)/,
    '$1    <meta name="author" content="LongFu88 Editorial Team">\n',
  );
}

function patchDisclaimerCopy(html) {
  const old =
    '<strong>Not financial or legal advice.</strong> Guides are for general information.';
  const next =
    '<strong>This is not financial advice.</strong> <strong>This is not legal advice.</strong> Guides are for general information only.';
  if (!html.includes(old)) return html;
  return html.replaceAll(old, next);
}

function patchHelpContactLinks(html, fileName) {
  if (fileName !== 'help.html') return html;
  return html.replace(
    'our <a href="/about#contact">about contact section</a>',
    'our <a href="/about#contact">about page contact section</a>',
  );
}

function patchFooterPanelTitles(html) {
  let out = html;
  out = out.replace(/(class="logo__img logo__img--footer"[^>]*)\sloading="lazy"/g, '$1');
  out = out.replace(
    /(<h2 class="footer__panel-title" id="footer-nav-play">[\s\S]*?<\/svg>\s*)Play(\s*<\/h2>)/g,
    '$1Play on LongFu88$2',
  );
  out = out.replace(
    /(<h2 class="footer__panel-title" id="footer-nav-safety">[\s\S]*?<\/svg>\s*)Safety(\s*<\/h2>)/g,
    '$1Safety &amp; trust$2',
  );
  return out;
}

function patchHtml(filePath) {
  const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
  const fileName = path.basename(filePath);
  const depth = fileDepth(rel);
  const llmsHref = depth === 0 ? '/llms.txt' : '../'.repeat(depth) + 'llms.txt';
  const llmsLine = `    <link rel="llms" href="${llmsHref}">\n`;

  let html = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  const chrome = injectChromeIntoHtml(html, depth);
  if (chrome.changed) {
    html = chrome.html;
    changed = true;
  }

  if (HUB_SCHEMA_NAMES[fileName]) {
    const next = patchHubSchemaName(html, fileName);
    if (next !== html) {
      html = next;
      changed = true;
    }
  }

  if (META_DESCRIPTIONS[fileName]) {
    const next = patchMetaDescription(html, fileName);
    if (next !== html) {
      html = next;
      changed = true;
    }
  }

  const metaDesc = extractMetaDescription(html);
  if (metaDesc && (fileName.endsWith('.html') || rel.includes('/index.html'))) {
    const synced = patchSchemaDescription(html, metaDesc);
    if (synced !== html) {
      html = synced;
      changed = true;
    }
    if (fileName === 'index.html' && depth === 0) {
      const siteSynced = patchWebSiteDescription(html, metaDesc);
      if (siteSynced !== html) {
        html = siteSynced;
        changed = true;
      }
    }
  }

  const dated = patchDateModified(html);
  if (dated !== html) {
    html = dated;
    changed = true;
  }

  const searchFixed = patchSearchAction(html);
  if (searchFixed !== html) {
    html = searchFixed;
    changed = true;
  }

  const newsFixed = patchNewsLinks(html);
  if (newsFixed !== html) {
    html = newsFixed;
    changed = true;
  }

  if (!html.includes('rel="llms"')) {
    html = html.replace(/(<meta charset="UTF-8">\r?\n)/, `$1${llmsLine}`);
    changed = true;
  }

  if (html.includes('property="og:image"') && !html.includes('og:image:width')) {
    html = html.replace(
      /(<meta property="og:image" content="[^"]+">\r?\n)/g,
      `$1${OG_DIMS}`,
    );
    changed = true;
  }

  if (html.includes('id="partial-header"') && !html.includes('class="noscript-nav"')) {
    html = html.replace(
      /(\s*)<div id="partial-header">/,
      `$1${NOSCRIPT_NAV}$1<div id="partial-header">`,
    );
    changed = true;
  }

  if (html.includes('id="partial-footer"') && !html.includes('class="noscript-footer"')) {
    html = html.replace(
      /(\s*)<div id="partial-footer">/,
      `$1${NOSCRIPT_FOOTER}$1<div id="partial-footer">`,
    );
    changed = true;
  }

  const ibiaPatched = html.replace(/https:\/\/(?:www\.)?ibia\.(?:sport|bet)\/?/g, IBIA_URL);
  if (ibiaPatched !== html) {
    html = ibiaPatched;
    changed = true;
  }

  const contactFixed = html.replace(/href="about\.html#contact"/g, 'href="/about#contact"');
  if (contactFixed !== html) {
    html = contactFixed;
    changed = true;
  }

  const bylinePatched = patchHubByline(html, fileName);
  if (bylinePatched !== html) {
    html = bylinePatched;
    changed = true;
  }

  const personPatched = patchPersonSchema(html, fileName);
  if (personPatched !== html) {
    html = personPatched;
    changed = true;
  }

  const jsonLdFixed = patchBrokenJsonLdScript(html);
  if (jsonLdFixed !== html) {
    html = jsonLdFixed;
    changed = true;
  }

  const personExpertisePatched = patchPersonExpertiseFields(html);
  if (personExpertisePatched !== html) {
    html = personExpertisePatched;
    changed = true;
  }

  const authorIdsPatched = patchAuthorSchemaIds(html);
  if (authorIdsPatched !== html) {
    html = authorIdsPatched;
    changed = true;
  }

  const bylinesPatched = patchArticleBylines(html);
  if (bylinesPatched !== html) {
    html = bylinesPatched;
    changed = true;
  }

  const hubBylineRefresh = patchExistingHubByline(html);
  if (hubBylineRefresh !== html) {
    html = hubBylineRefresh;
    changed = true;
  }

  const paymentsByline = patchPaymentsByline(html, fileName);
  if (paymentsByline !== html) {
    html = paymentsByline;
    changed = true;
  }

  const metaAuthorPatched = patchMetaAuthorTag(html, rel);
  if (metaAuthorPatched !== html) {
    html = metaAuthorPatched;
    changed = true;
  }

  const disclaimerPatched = patchDisclaimerCopy(html);
  if (disclaimerPatched !== html) {
    html = disclaimerPatched;
    changed = true;
  }

  const helpPatched = patchHelpContactLinks(html, fileName);
  if (helpPatched !== html) {
    html = helpPatched;
    changed = true;
  }

  const footerPatched = patchFooterPanelTitles(html);
  if (footerPatched !== html) {
    html = footerPatched;
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, html, 'utf8');
  }
  return changed;
}

const files = globSync('**/*.html', {
  cwd: ROOT,
  ignore: ['node_modules/**'],
  absolute: true,
});

let count = 0;
for (const file of files) {
  if (patchHtml(file)) count += 1;
}

console.log(`Quick-win patches applied to ${count} of ${files.length} HTML files.`);
