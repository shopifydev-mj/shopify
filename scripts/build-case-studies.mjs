// Builds the case study pages from Markdown.
//   Source:  _content/case-studies/*.md  (underscore folder: GitHub Pages never publishes it)
//   Output:  case-studies/index.html, case-studies/<slug>/index.html,
//            images/case-studies/*, sitemap.xml, robots.txt
// Run: npm run build:case-studies
// When heyjson.com is live, change SITE below (or set SITE_URL) and rebuild.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import YAML from 'yaml';
import sharp from 'sharp';

// --drafts: also build drafts (marked noindex, left out of the sitemap) to preview them locally. Never commit that output.
const DRAFTS = process.argv.includes('--drafts');
const SITE = (process.env.SITE_URL || 'https://shopifydev-mj.github.io/shopify').replace(/\/$/, '');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(ROOT, '_content/case-studies');
const OUT = join(ROOT, 'case-studies');
const IMG_OUT = join(ROOT, 'images/case-studies');

const AUTHOR = {
  name: 'Mark Jason Nastor',
  role: 'Freelance Shopify developer',
  url: `${SITE}/`,
  image: `${SITE}/images/jason-portrait.jpg`,
  sameAs: [
    'https://www.linkedin.com/in/markjasonnastor-shopify',
    'https://www.shopify.com/partners/directory/partner/mark54',
  ],
};

/* ---------- helpers ---------- */
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Curly quotes and apostrophes in text (never inside tags or attributes)
const smart = (html) => html.replace(/>([^<]+)</g, (m, t) => '>' + t
  .replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/(\w)'(\w)/g, '$1’$2')
  .replace(/(^|[\s(—])'/g, '$1‘').replace(/'/g, '’')
  .replace(/(^|[\s(—])"/g, '$1“').replace(/"/g, '”') + '<');
const plain = (s = '') => String(s).replace(/(\w)'(\w)/g, '$1’$2')
  .replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”');
const fmtDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const host = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const md = (s) => smart(marked.parse(s.trim()));
const mdInline = (s) => smart('>' + marked.parseInline(s.trim()) + '<').slice(1, -1);

function readStudy(file) {
  const raw = readFileSync(join(SRC, file), 'utf8').replace(/\r\n/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: no front matter`);
  const fm = YAML.parse(m[1]);
  let body = m[2]
    .replace(/<!--[\s\S]*?-->/g, '')       // hidden notes and CHECK markers
    .replace(/\n-{3,}\s*$/, '')             // closing rule
    .replace(/[ \t]+\n/g, '\n').trim();
  const h1 = (body.match(/^# (.+)$/m) || [])[1] || fm.client;
  body = body.replace(/^# .+\n+/, '');
  const [lead, ...rest] = body.split(/\n(?=## )/);
  const sections = rest.map((s) => {
    const [first, ...lines] = s.split('\n');
    return { title: first.replace(/^## /, '').trim(), md: lines.join('\n').trim() };
  });
  return { ...fm, file, h1, lead, sections };
}

function renderSection(sec, study) {
  const t = sec.title.toLowerCase().replace(/’/g, "'");
  const id = t.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (t.startsWith('questions')) {
    const pairs = sec.md.split(/\n{2,}/).map((p) => p.match(/^\*\*(.+?)\*\*\s*\n?([\s\S]*)$/)).filter(Boolean)
      .map(([, q, a]) => ({ q: q.trim(), a: a.trim() }));
    study.faq = pairs;
    return `<section class="cs-sec" id="${id}"><h2>${mdInline(sec.title)}</h2>
<div class="cs-faq">${pairs.map(({ q, a }) => `<h3>${mdInline(q)}</h3>\n${md(a)}`).join('\n')}</div></section>`;
  }
  if (t.startsWith('in the client')) {
    return `<section class="cs-sec cs-quote-sec" id="${id}"><h2 class="cs-vh">${mdInline(sec.title)}</h2>${md(sec.md).replaceAll('<blockquote>', '<blockquote class="cs-quote">')}</section>`;
  }
  let html = md(sec.md);
  if (t.startsWith("what i'd improve")) html = html.replace('<p>', '<p class="cs-note">');
  return `<section class="cs-sec" id="${id}"><h2>${mdInline(sec.title)}</h2>\n${html}</section>`;
}

/* ---------- images ---------- */
async function buildImages(study) {
  if (!study.image) return null;
  const src = join(ROOT, study.image);
  if (!existsSync(src)) { console.warn(`! ${study.slug}: image not found: ${study.image}`); return null; }
  const meta = await sharp(src).metadata();
  const ratio = meta.height / meta.width;
  const out = {};
  for (const w of [800, 1600]) {
    const width = Math.min(w, meta.width);
    const name = `${study.slug}-${w}.webp`;
    await sharp(src).resize({ width }).webp({ quality: 80 }).toFile(join(IMG_OUT, name));
    out[w] = { name, width, height: Math.round(width * ratio) };
  }
  out.og = `${study.slug}-og.jpg`;
  await sharp(src).resize(1200, 630, { fit: 'cover', position: 'top' }).jpeg({ quality: 82, mozjpeg: true }).toFile(join(IMG_OUT, out.og));
  return out;
}

// Pictures inside the text: ![alt](file.png "caption"), with the file in _content/case-studies/images
async function buildFigures(study) {
  study.figs = {};
  for (const [, file] of study.sections.map((s) => s.md).join('\n').matchAll(/!\[[^\]]*\]\(([^\s)]+)/g)) {
    const src = join(SRC, 'images', file);
    if (!existsSync(src)) throw new Error(`${study.slug}: picture not found: ${file}`);
    const meta = await sharp(src).metadata();
    const width = Math.min(1600, meta.width);
    const name = file.replace(/\.\w+$/, '.webp');
    await sharp(src).resize({ width }).webp({ quality: 82 }).toFile(join(IMG_OUT, name));
    study.figs[file] = { name, width, height: Math.round((meta.height * width) / meta.width) };
  }
}
// columns that hold words read from the left; columns of numbers line up on the right
const alignText = (table) => {
  const rows = [...table.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(([, r]) => [...r.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(([, c]) => c.replace(/<[^>]+>/g, '').trim())).filter((r) => r.length);
  const words = (i) => rows.filter((r) => r[i] && !/^([-+$£€]?\d|n\/a$|free$|paid$|none$)/i.test(r[i])).length > rows.length / 2;
  return table.replace(/<tr>[\s\S]*?<\/tr>/g, (tr) => { let i = -1; return tr.replace(/<(t[hd])>/g, (m, tag) => (++i && words(i) ? `<${tag} class="cs-text">` : m)); });
};

const figures = (html, study, root) => html
  .replace(/<p><img src="([^"]+)" alt="([^"]*)"(?: title="([^"]*)")?><\/p>/g, (m, file, alt, cap) => {
    const f = study.figs[file];
    return `<figure class="cs-fig"><a href="${root}images/case-studies/${f.name}" target="_blank" rel="noopener" title="Open the full-size picture"><img src="${root}images/case-studies/${f.name}" width="${f.width}" height="${f.height}" alt="${alt}" loading="lazy"></a>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  })
  .replace(/<table>[\s\S]*?<\/table>/g, alignText)
  .replace(/<table>/g, '<div class="cs-table"><table>').replace(/<\/table>/g, '</table></div>');

/* ---------- shared chrome ---------- */
const head = ({ title, description, canonical, root, ogImage, ogAlt = '', ogType = 'website', jsonld, noindex }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="theme-color" content="#08090a">
<meta name="color-scheme" content="dark">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${AUTHOR.name}">
<meta name="robots" content="${noindex ? 'noindex' : 'max-image-preview:large'}">
<link rel="canonical" href="${canonical}">
<meta property="og:site_name" content="${AUTHOR.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${canonical}">
${ogImage ? `<meta property="og:image" content="${ogImage}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="${esc(ogAlt)}">\n<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" type="image/png" href="${root}images/jason_logo.png">
<link rel="preload" href="${root}fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${root}fonts/playfair-display-bold-italic-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}css/case-study.css">
<script type="application/ld+json">${JSON.stringify(jsonld)}</script>
</head>
<body>
<a class="cs-skip" href="#main">Skip to content</a>
<header class="cs-header"><nav class="cs-nav">
<a class="cs-logo" href="${root}" aria-label="${AUTHOR.name}, home"><img src="${root}images/jason_logo.png" alt="" width="32" height="32"><span>Mark Jason</span></a>
<ul class="cs-links">
<li><a href="${root}#reviews">Reviews</a></li>
<li><a href="${root}#projects">Selected Work</a></li>
<li><a href="${root}case-studies/" aria-current="page">Case Studies</a></li>
<li><a href="${root}#contact">Contact</a></li>
</ul>
<a class="cs-btn cs-btn-sm" href="${root}#contact">Book a free call</a>
</nav></header>
`;

const foot = (root) => `<footer class="cs-footer"><div class="cs-wrap-wide">
<p><strong>${AUTHOR.name}</strong> · Freelance Shopify developer, Philippines</p>
<p><a href="${root}">Home</a> · <a href="${root}case-studies/">Case studies</a> · <a href="${root}#contact">Contact</a></p>
<p class="cs-muted">© ${new Date().getFullYear()} ${AUTHOR.name}</p>
</div></footer>
</body>
</html>
`;

const accent = (h1, part) => {
  const safe = esc(plain(h1));
  if (!part || !h1.includes(part)) return safe;
  return safe.replace(esc(plain(part)), `<em class="cs-acc">${esc(plain(part))}</em>`);
};

/* ---------- case study page ---------- */
function studyPage(s, all) {
  const root = '../../';
  const url = `${SITE}/case-studies/${s.slug}/`;
  const sectionsHtml = figures(s.sections.map((sec) => renderSection(sec, s)).join('\n'), s, root);
  const img = s.img;
  const related = (s.related || []).map((slug) => all.find((o) => o.slug === slug) || console.warn(`! ${s.slug}: related study not published: ${slug}`)).filter(Boolean);
  const services = Array.isArray(s.services) ? s.services : [];

  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        headline: plain(s.h1),
        name: plain(s.meta_title || s.h1),
        description: plain(s.meta_description),
        url,
        mainEntityOfPage: url,
        datePublished: s.published,
        dateModified: s.updated || s.published,
        inLanguage: 'en',
        isPartOf: { '@type': 'CollectionPage', '@id': `${SITE}/case-studies/#page`, name: 'Shopify case studies', url: `${SITE}/case-studies/` },
        image: img ? [
          { '@type': 'ImageObject', url: `${SITE}/images/case-studies/${img.og}`, width: 1200, height: 630 },
          { '@type': 'ImageObject', url: `${SITE}/images/case-studies/${img[1600].name}`, width: img[1600].width, height: img[1600].height, caption: s.image_alt },
        ] : undefined,
        author: { '@type': 'Person', '@id': `${SITE}/#person`, name: AUTHOR.name, jobTitle: AUTHOR.role, url: AUTHOR.url, image: AUTHOR.image, sameAs: AUTHOR.sameAs },
        publisher: { '@id': `${SITE}/#person` },
        about: { '@type': 'Organization', name: s.client, url: s.url || undefined },
        mentions: { '@type': 'SoftwareApplication', name: 'Shopify', applicationCategory: 'BusinessApplication', operatingSystem: 'Web', url: 'https://www.shopify.com/' },
        keywords: [s.category, ...services].join(', '),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Case studies', item: `${SITE}/case-studies/` },
          { '@type': 'ListItem', position: 3, name: s.client, item: url },
        ],
      },
      s.faq && s.faq.length ? {
        '@type': 'FAQPage',
        mainEntity: s.faq.map(({ q, a }) => ({ '@type': 'Question', name: plain(q), acceptedAnswer: { '@type': 'Answer', text: plain(a.replace(/\*\*/g, '')) } })),
      } : undefined,
    ].filter(Boolean),
  };

  return head({ title: plain(s.meta_title), description: plain(s.meta_description), canonical: url, root, ogImage: img && `${SITE}/images/case-studies/${img.og}`, ogAlt: s.image_alt, ogType: 'article', jsonld, noindex: s.status !== 'published' })
+ `<main id="main" class="cs-article">
<div class="cs-wrap">
<nav class="cs-crumbs" aria-label="Breadcrumb"><a href="${root}">Home</a><span>/</span><a href="${root}case-studies/">Case studies</a><span>/</span><span aria-current="page">${esc(s.client)}</span></nav>
<p class="cs-kicker">${esc(s.category)} · ${esc(plain(s.industry))}</p>
<h1>${accent(s.h1, s.accent)}</h1>
<div class="cs-byline">
<img src="${root}images/jason-avatar.jpg" alt="" width="44" height="44">
<p><a href="${root}" class="cs-byline-name">${AUTHOR.name}</a>, freelance Shopify developer<br>
<span>${s.year ? `Project: ${esc(String(s.year))} · ` : ''}Updated <time datetime="${s.updated || s.published}">${fmtDate(s.updated || s.published)}</time>${s.url ? ` · <a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(host(s.url))} ↗</a>` : ''}</span></p>
</div>
<div class="cs-lead">${md(s.lead)}</div>
<dl class="cs-facts">
<div><dt>Client</dt><dd>${esc(s.client)}</dd></div>
<div><dt>Industry</dt><dd>${esc(plain(s.industry))}</dd></div>
${s.year ? `<div><dt>Year</dt><dd>${esc(String(s.year))}</dd></div>` : ''}
<div><dt>What I did</dt><dd>${services.map((x) => esc(x)).join(', ')}</dd></div>
</dl>
</div>
${img ? `<figure class="cs-hero"><img src="${root}images/case-studies/${img[1600].name}" srcset="${root}images/case-studies/${img[800].name} ${img[800].width}w, ${root}images/case-studies/${img[1600].name} ${img[1600].width}w" sizes="(min-width: 1120px) 1040px, 100vw" width="${img[1600].width}" height="${img[1600].height}" alt="${esc(s.image_alt || '')}" fetchpriority="high">${s.image_caption ? `<figcaption>${esc(plain(s.image_caption))}</figcaption>` : ''}</figure>` : ''}
<div class="cs-wrap cs-body">
${sectionsHtml}
<aside class="cs-author" aria-label="About the developer">
<img src="${root}images/jason-avatar.jpg" alt="${AUTHOR.name}" width="64" height="64" loading="lazy">
<div><p class="cs-author-name">${AUTHOR.name}</p>
<p>Freelance Shopify developer in the Philippines. I design, build and maintain Shopify stores, working directly with the store owner.</p>
<a class="cs-btn" href="${root}#contact">Book a free call</a></div>
</aside>
</div>
${related.length ? `<nav class="cs-related cs-wrap-wide" aria-label="More case studies"><p class="cs-muted">More case studies</p><div class="cs-related-grid">
${related.map((o) => `<a href="${root}case-studies/${o.slug}/"><span class="cs-related-name">${esc(o.client)}</span><span>${esc(plain(o.card_line))}</span></a>`).join('\n')}
</div></nav>` : ''}
</main>
` + foot(root);
}

/* ---------- listing page ---------- */
function listingPage(all) {
  const root = '../';
  const url = `${SITE}/case-studies/`;
  const cats = [...new Set(all.map((s) => s.category))].sort();
  const slugify = (c) => c.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-');
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage', '@id': `${url}#page`, name: 'Shopify case studies', url,
        description: 'Shopify case studies by Mark Jason Nastor, a freelance Shopify developer in the Philippines.',
        author: { '@type': 'Person', '@id': `${SITE}/#person`, name: AUTHOR.name, url: AUTHOR.url, sameAs: AUTHOR.sameAs },
        mainEntity: { '@type': 'ItemList', itemListElement: all.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/case-studies/${s.slug}/`, name: plain(s.h1) })) },
      },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Case studies', item: url },
      ] },
    ],
  };
  const card = (s) => `<li class="cs-card" data-cat="${slugify(s.category)}"><a href="${s.slug}/">
<div class="cs-card-img">${s.img ? `<img src="${root}images/case-studies/${s.img[800].name}" width="${s.img[800].width}" height="${s.img[800].height}" alt="${esc(s.image_alt || '')}" loading="lazy">` : ''}</div>
<p class="cs-card-cat">${esc(s.category)}</p>
<h2>${esc(s.client)}</h2>
<p class="cs-card-line">${esc(plain(s.card_line))}</p>
<span class="cs-card-more">Read case study <span aria-hidden="true">→</span></span>
</a></li>`;

  return head({ title: 'Shopify Case Studies | Freelance Developer, Philippines', description: 'Shopify stores I’ve built, redesigned and maintained: the problem, what I did, and what I’d improve next. By Mark Jason Nastor, freelance Shopify developer in the Philippines.', canonical: url, root, ogImage: all[0]?.img && `${SITE}/images/case-studies/${all[0].img.og}`, ogAlt: all[0]?.image_alt, jsonld })
+ `<main id="main" class="cs-list">
<div class="cs-wrap-wide">
<nav class="cs-crumbs" aria-label="Breadcrumb"><a href="${root}">Home</a><span>/</span><span aria-current="page">Case studies</span></nav>
<h1>Shopify case studies, <em class="cs-acc">start to finish.</em></h1>
<p class="cs-list-intro">Stores I’ve built, redesigned and looked after as a freelance Shopify developer. Each one covers the problem, what I did, and what I’d improve next.</p>
<div class="cs-tabs" role="group" aria-label="Filter by type of work">
<button type="button" data-filter="all" aria-pressed="true">All <span>${all.length}</span></button>
${cats.map((c) => `<button type="button" data-filter="${slugify(c)}" aria-pressed="false">${esc(c)} <span>${all.filter((s) => s.category === c).length}</span></button>`).join('\n')}
</div>
<ul class="cs-grid">
${all.map(card).join('\n')}
</ul>
</div>
</main>
<script>
document.querySelectorAll('.cs-tabs button').forEach(function (b) {
  b.addEventListener('click', function () {
    var f = b.getAttribute('data-filter');
    document.querySelectorAll('.cs-tabs button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    document.querySelectorAll('.cs-card').forEach(function (c) { c.hidden = f !== 'all' && c.getAttribute('data-cat') !== f; });
  });
});
</script>
` + foot(root);
}

/* ---------- build ---------- */
const files = readdirSync(SRC).filter((f) => f.endsWith('.md'));
const studies = files.map(readStudy).filter((s) => s.status === 'published' || (DRAFTS && s.status === 'draft'))
  .sort((a, b) => String(b.year).localeCompare(String(a.year)) || a.client.localeCompare(b.client));

rmSync(OUT, { recursive: true, force: true });
rmSync(IMG_OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
mkdirSync(IMG_OUT, { recursive: true });

for (const s of studies) { s.img = await buildImages(s); await buildFigures(s); }
for (const s of studies) {
  mkdirSync(join(OUT, s.slug), { recursive: true });
  writeFileSync(join(OUT, s.slug, 'index.html'), studyPage(s, studies));
  console.log(`✓ case-studies/${s.slug}/`);
}
writeFileSync(join(OUT, 'index.html'), listingPage(studies));
console.log('✓ case-studies/ (listing)');

// Keep the "See all N case studies" buttons on the homepage in step
const home = join(ROOT, 'index.html');
const published = studies.filter((s) => s.status === 'published').length;
writeFileSync(home, readFileSync(home, 'utf8').replace(/(<span data-cs-count>)\d+/g, `$1${published}`));

const today = new Date().toLocaleDateString('en-CA'); // local YYYY-MM-DD
const urls = [
  { loc: `${SITE}/`, lastmod: today },
  { loc: `${SITE}/case-studies/`, lastmod: today },
  ...studies.filter((s) => s.status === 'published').map((s) => ({ loc: `${SITE}/case-studies/${s.slug}/`, lastmod: s.updated || s.published })),
];
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(ROOT, 'robots.txt'), `# Search engines and AI assistants are welcome.
User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);
console.log(`✓ sitemap.xml (${urls.length} URLs), robots.txt`);
const drafts = files.length - studies.length;
if (drafts) console.log(`  (${drafts} draft${drafts > 1 ? 's' : ''} skipped)`);
