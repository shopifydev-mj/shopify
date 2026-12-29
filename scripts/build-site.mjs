import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { marked } from 'marked';
import YAML from 'yaml';
import sharp from 'sharp';
import { homepage, hire, linkList, projects, emailLink, profileLinks } from './homepage.mjs';
import { reviewCarousel } from './review-carousel.mjs';
import { cvContent, cvPage } from './cv-page.mjs';
import { themeEditor } from './theme-editor.mjs';
import { backdrop, portraitSource } from './optimize-portrait.mjs';
import {
  ROOT, SITE, FORM_URL, brand, name, email, whatsapp, booking, updated,
  person, esc, dateLabel, pageHead, pageFoot, inlineStyles, breadcrumbSchema
} from './site-layout.mjs';

function entries(directory, prefix = '') {
  const source = join(ROOT, '_content', directory);
  return readdirSync(source).filter(file => file.endsWith('.md')).map(file => {
    const raw = readFileSync(join(source, file), 'utf8').replace(/\r\n/g, '\n');
    const frontMatter = raw.match(/^---\n([\s\S]+?)\n---\n([\s\S]*)$/);
    if (!frontMatter) throw new Error(`Missing front matter in ${directory}/${file}`);
    const [, metadata, body] = frontMatter;
    const entry = YAML.parse(metadata);
    if (!/^[a-z0-9-]+$/.test(entry.slug || '') || !entry.title || !entry.description) {
      throw new Error(`Missing title, description or valid slug in ${directory}/${file}`);
    }
    return { ...entry, body, path: prefix + entry.slug + '/' };
  }).filter(entry => entry.status !== 'draft');
}

function write(path, content) {
  const destination = join(ROOT, path);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, content);
}

const home = {
  title: 'Shopify Developer Philippines | Hey! JSON',
  description: 'Mark Jason Nastor, a senior Shopify developer and Select Partner in the Philippines. Store builds and migrations, plus the design, SEO and AI work around them.',
  path: ''
};
const services = entries('services', 'services/').sort((a, b) => a.order - b.order);
const info = entries('pages');
const articles = entries('insights', 'insights/').sort((a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title));
const about = info.find(page => page.slug === 'about');
const topics = new Map([...services, ...info.filter(page => page.inquiry_topic)]
  .map(page => [page.slug, page.inquiry_topic || page.title]));

const serviceIndex = {
  title: 'Shopify development services',
  description: 'Shopify development, performance, conversion optimization, migrations and ongoing support for ecommerce stores.',
  path: 'services/',
  active: 'services'
};
const insightIndex = {
  title: 'Shopify insights',
  description: 'Practical Shopify guides by Mark Jason Nastor, with examples from client migrations, product configurators and performance work.',
  path: 'insights/',
  active: 'insights'
};
const contact = {
  title: 'Let’s talk about your Shopify store',
  meta_title: 'Contact Mark Jason Nastor | Shopify Developer',
  description: 'Send your Shopify store URL and project details, or book a 30-minute call with Mark Jason Nastor.',
  path: 'contact/',
  active: 'contact'
};
const reviewPage = {
  title: 'Trusted by Shopify merchants worldwide',
  meta_title: 'Shopify Client Reviews | Mark Jason Nastor',
  description: 'Read client feedback from Shopify storefront builds, migrations and ongoing theme development by Mark Jason Nastor.',
  path: 'reviews/'
};

const fullUrl = (page) => SITE + '/' + page.path;
const summary = (page) => ({ title: page.title, description: page.description, url: page.path });
const pages = [...services, ...info, ...articles, serviceIndex, insightIndex, contact, reviewPage, cvPage];
if (new Set(pages.map(page => page.path)).size !== pages.length) throw new Error('Duplicate site path.');

function render(page, content, graph, { parent, article = false, extraHead = '', chat = true } = {}) {
  const url = fullUrl(page);
  const root = '../'.repeat(page.path.split('/').length - 1) || './';
  const crumbs = parent ? [[parent.title, fullUrl(parent)], [page.title, url]] : [[page.title, url]];
  const navigation = page.path ? [
    { '@type': 'WebPage', '@id': url + '#page', url, name: page.title, description: page.description, isPartOf: { '@id': SITE + '/#website' } },
    breadcrumbSchema(crumbs)
  ] : [];
  write(page.path + 'index.html', pageHead({
    title: page.meta_title || page.title, description: page.description, url, root, active: parent?.active || page.active,
    graph: [...navigation, ...graph], article, image: page.image, imageAlt: page.image_alt,
    styles: page === home ? inlineStyles('portfolio.css', 'home.css', 'home-tools.css') : undefined,
    extraHead: page === home ? [
      '<link rel="preload" href="fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>',
      '<link rel="preload" href="fonts/playfair-display-bold-italic-latin.woff2" as="font" type="font/woff2" crossorigin>',
      '<script src="js/home-motion.js" defer></script>'
    ].join('\n  ') : extraHead
  }) + content + pageFoot(root, { chat }));
}

function heading(page, root, parent) {
  return `<div class="wrap page-heading">
    <nav aria-label="Breadcrumb"><ol class="breadcrumbs">
      <li><a href="${root}">Home</a></li>
      ${parent ? `<li><a href="${root}${parent.path}">${esc(parent.title)}</a></li>` : ''}
      <li aria-current="page">${esc(page.title)}</li>
    </ol></nav>
    <h1>${esc(page.title)}</h1>
    <p class="intro">${esc(page.description)}</p>
    ${page.published ? `<p class="byline">By <a href="${root}about/">${name}</a> · <time datetime="${page.published}">${dateLabel(page.published)}</time>${page.updated && page.updated !== page.published ? ` · Updated <time datetime="${page.updated}">${dateLabel(page.updated)}</time>` : ''}</p>` : ''}
  </div>`;
}

function related(page, root) {
  if (!page.related?.length) return '';
  return `<section class="wrap related"><h2>Related reading</h2>${linkList(page.related.map(
    ({ path, title }) => ({ url: root + path, title, event: path.startsWith('case-studies/') ? 'case_study_click' : undefined, id: path.split('/')[1] })
  ))}</section>`;
}

function writeArticle(page, parent, graph) {
  const root = parent ? '../../' : '../';
  render(page, `<main id="main">
    ${heading(page, root, parent)}
    <div class="wrap"><div class="reading">${marked.parse(page.body)}</div></div>
    ${related(page, root)}
    ${hire(root, topics.has(page.slug) ? page.slug : undefined)}
  </main>`, graph, { parent, article: parent === insightIndex });
}

function writeIndex(page, children, { beside, extraHead } = {}) {
  const list = linkList(children.map(child => ({ ...summary(child), url: '../' + child.path })));
  render(page, `<main id="main">${heading(page, '../')}
    ${beside ? `<div class="wrap services-layout"><div>${list}</div>${beside}</div>` : `<div class="wrap reading">${list}</div>`}
    ${hire('../')}
  </main>`, [{
    '@type': 'CollectionPage', '@id': fullUrl(page) + '#page',
    mainEntity: { '@type': 'ItemList', itemListElement: children.map((child, index) => ({
      '@type': 'ListItem', position: index + 1, name: child.title, url: fullUrl(child)
    })) }
  }], { extraHead });
}

render(home, homepage(articles, services), [
  { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: brand, alternateName: 'HeyJSON', inLanguage: 'en', publisher: { '@id': person['@id'] } },
  { '@type': 'ProfilePage', '@id': SITE + '/#page', url: SITE + '/', name: home.title, mainEntity: { '@id': person['@id'] }, isPartOf: { '@id': SITE + '/#website' } },
  person
]);

const sitePath = new URL(SITE + '/').pathname;
write('404.html', pageHead({
  title: 'Page not found | Hey! JSON',
  description: 'Find Shopify services, case studies, or contact Mark Jason Nastor.',
  url: SITE + '/404.html',
  root: sitePath,
  graph: [],
  noindex: true,
  canonical: null
}) + `<main id="main" class="wrap page-heading">
  <h1>Page not found</h1>
  <p class="intro">This link may have moved. You can still find my Shopify work or get in touch about a project.</p>
  <div class="actions">
    <a class="button" href="${sitePath}">Back to the homepage</a>
    <a class="button button-outline" href="${sitePath}case-studies/">Browse case studies</a>
  </div>
</main>` + pageFoot(sitePath));

writeIndex(serviceIndex, services, {
  beside: `<section class="services-try" id="try" aria-labelledby="try-heading">
      <h2 id="try-heading">Go on, <em>edit it.</em></h2>
      <p>Drag a section, change the headline, switch on a bundle. This is how easily your team will edit the store I build.</p>
      ${themeEditor()}
    </section>`,
  extraHead: '<link rel="stylesheet" href="../css/theme-editor.css">\n  <script src="../js/theme-editor.js" defer></script>'
});
writeIndex(insightIndex, articles);

for (const page of services) {
  writeArticle(page, serviceIndex, [{
    '@type': 'Service', '@id': fullUrl(page) + '#service', url: fullUrl(page),
    name: page.title, description: page.description, serviceType: page.title, provider: person
  }]);
}
for (const page of info) writeArticle(page, null, page === about ? [{
  '@type': 'ProfilePage', '@id': fullUrl(page) + '#page', mainEntity: person
}] : []);
for (const page of articles) {
  const url = fullUrl(page);
  writeArticle(page, insightIndex, [{
    '@type': 'BlogPosting', '@id': url + '#article', url, headline: page.title, description: page.description,
    mainEntityOfPage: { '@id': url + '#page' }, datePublished: page.published, dateModified: page.updated || page.published,
    author: person, image: SITE + '/' + page.image, publisher: { '@id': person['@id'] }, inLanguage: 'en'
  }]);
}

const topicPicker = `<label class="topic-picker"${FORM_URL ? '' : ' hidden'}>What can I help with?
    <select name="topic" data-inquiry-topic>
      <option value="">General Shopify project</option>
      ${Array.from(topics, ([slug, label]) => `<option value="${esc(slug)}">${esc(label)}</option>`).join('\n      ')}
    </select>
  </label>`;
const inquiryForm = FORM_URL ? `<form class="contact-form" action="${FORM_URL}" method="post" data-contact-form>
  ${topicPicker}
  <label>Name <input name="name" autocomplete="name" required maxlength="120"></label>
  <label>Email <input name="email" type="email" autocomplete="email" required maxlength="254"></label>
  <label>Store URL (optional) <input name="store" type="url" autocomplete="url" placeholder="https://your-store.com" maxlength="300"></label>
  <label>What would you like help with? <textarea name="message" rows="5" required maxlength="6000"></textarea></label>
  <input class="honeypot" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
  <p class="form-note">Your message is submitted through Formspree so I can reply by email.</p>
  <button class="button" type="submit">Send inquiry</button>
  <p class="form-status" role="status"></p>
</form>` : `
  <p>Include your store URL, what you want to change and any deadline you’re working toward.</p>
  ${topicPicker}
  <div class="actions"><a class="button" href="mailto:${email}?subject=Shopify%20project%20inquiry" data-event="email_click" data-inquiry-email>Email me about your project <span aria-hidden="true">↗</span></a></div>`;

render(contact, `<main id="main">
  ${heading(contact, '../')}
  <div class="wrap contact-layout">
    <section id="inquiry" aria-labelledby="inquiry-heading"><h2 id="inquiry-heading">Send an inquiry</h2>${inquiryForm}</section>
    <section aria-labelledby="reach-heading"><h2 id="reach-heading">Reach me directly</h2>
      <p>I work from Dagupan City (UTC+8). If your team works in a different time zone, include your preferred hours.</p>
      <div class="contact-links">
        <div class="contact-address">${emailLink(email)} <button class="copy-email" type="button" data-copy-email="${email}" hidden>Copy email</button></div>
        <p class="form-status" role="status" data-copy-status></p>
        <a href="${whatsapp}" data-event="whatsapp_click" data-inquiry-whatsapp>Message me on WhatsApp</a>
        <p>${profileLinks()}</p>
      </div>
    </section>
  </div>
  <section class="booking-area" id="book"><div class="wrap">
    <h2>Book a 30-minute call</h2>
    <p>Bring your store URL and one thing you’d like to work on first.</p>
    <div class="actions">
      <a class="button" href="${booking}" data-event="booking_external_click">Choose a time on Calendly <span aria-hidden="true">↗</span></a>
      <button class="button button-outline" type="button" data-booking-url="${booking}" aria-controls="booking-widget" hidden>View times here</button>
    </div>
    <p id="booking-status" class="form-status" role="status"></p>
    <div id="booking-widget" class="booking-widget" tabindex="-1" aria-label="Calendly booking calendar" hidden></div>
  </div></section>
</main>`, [{ '@type': 'ContactPage', '@id': fullUrl(contact) + '#page', mainEntity: person }]);

render(reviewPage, `<main id="main">
  <section class="wrap section" aria-labelledby="shopify-review-heading">${reviewCarousel('../', 'h1')}</section>
</main>`, []);

// The floating download button takes the bottom of this page, so the chat launcher stays off it.
render(cvPage, cvContent(), [{
  '@type': 'ProfilePage', '@id': fullUrl(cvPage) + '#page', mainEntity: person
}], { extraHead: '<link rel="stylesheet" href="../css/cv.css">', chat: false });

write('insights/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Shopify Insights by ${name}</title>
<link>${esc(fullUrl(insightIndex))}</link>
<description>${esc(insightIndex.description)}</description>
<language>en</language>
<atom:link href="${esc(fullUrl(insightIndex) + 'feed.xml')}" rel="self" type="application/rss+xml"/>
${articles.map(page => `<item>
  <title>${esc(page.title)}</title>
  <link>${esc(fullUrl(page))}</link>
  <guid isPermaLink="true">${esc(fullUrl(page))}</guid>
  <description>${esc(page.description)}</description>
  <pubDate>${new Date(page.published + 'T00:00:00Z').toUTCString()}</pubDate>
</item>`).join('\n')}
</channel></rss>
`);

const studies = readdirSync(join(ROOT, '_content/case-studies')).filter(file => file.endsWith('.md')).map(file => {
  const raw = readFileSync(join(ROOT, '_content/case-studies', file), 'utf8').replace(/\r\n/g, '\n');
  return YAML.parse(raw.split('\n---\n')[0].replace(/^---\n/, ''));
}).filter(study => study.status === 'published').map(study => ({ path: 'case-studies/' + study.slug + '/', updated: study.updated || study.published }));

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[home, ...pages, { path: 'case-studies/' }, ...studies].map(page =>
    `  <url><loc>${esc(fullUrl(page))}</loc><lastmod>${page.updated || page.published || updated}</lastmod></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

const thumbnails = join(ROOT, 'images/home-work');
mkdirSync(thumbnails, { recursive: true });
await Promise.all(projects.map(([slug]) => sharp(join(ROOT, 'images/case-studies', slug + '-800.webp'))
  .resize(288, 180, { fit: 'cover', position: 'top' })
  .webp({ quality: 76 })
  .toFile(join(thumbnails, slug + '.webp'))));

const socialPortrait = await sharp(backdrop(496, 630))
  .composite([{ input: await sharp(portraitSource).resize(496, 630, { fit: 'cover', position: 'top' }).toBuffer() }])
  .png().toBuffer();
const socialWordmark = await sharp({ text: {
  text: '<span foreground="#a9cf61"><b>Hey! JSON.</b></span>', font: 'sans-serif 67', rgba: true
} }).png().toBuffer();
const socialName = await sharp({ text: {
  text: '<span foreground="#f5f5f3">Mark Jason Nastor</span>', font: 'sans-serif 30', rgba: true
} }).png().toBuffer();
const socialRole = await sharp({ text: {
  text: '<span foreground="#b2b7ae">Shopify developer · Philippines</span>', font: 'sans-serif 22', rgba: true
} }).png().toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#10160e' } })
  .composite([
    { input: socialPortrait, left: 704, top: 0 },
    { input: socialWordmark, left: 65, top: 191 },
    { input: socialName, left: 70, top: 302 },
    { input: socialRole, left: 70, top: 364 }
  ])
  .jpeg({ quality: 86, mozjpeg: true }).toFile(join(ROOT, 'images/portfolio-preview.jpg'));
console.log(`Built homepage, ${pages.length} additional pages, RSS, and sitemap with ${pages.length + studies.length + 2} URLs.`);
