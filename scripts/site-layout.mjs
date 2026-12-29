import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const SITE = (process.env.SITE_URL || 'https://heyjson.dev').replace(/\/+$/, '');
export const FORM_URL = (process.env.FORMSPREE_URL || '').trim();
const chatEndpoint = (process.env.CHAT_ENDPOINT || '').trim();
const analyticsId = (process.env.GA4_MEASUREMENT_ID || '').trim();
if (FORM_URL && !/^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(FORM_URL)) throw new Error('FORMSPREE_URL must be a Formspree form endpoint.');
if (analyticsId && !/^G-[A-Z0-9]+$/.test(analyticsId)) throw new Error('GA4_MEASUREMENT_ID must start with G-.');
if (chatEndpoint) {
  const url = new URL(chatEndpoint);
  if (url.protocol !== 'https:' || url.username || url.password || url.hash || url.search) throw new Error('CHAT_ENDPOINT must be a public HTTPS endpoint without credentials or query parameters.');
}

export const name = 'Mark Jason Nastor';
export const brand = 'Hey! JSON';
export const partner = 'https://www.shopify.com/partners/directory/partner/mark54';
export const linkedIn = 'https://www.linkedin.com/in/markjasonnastor-shopify';
export const email = 'mjnastor.shopifydev@gmail.com';
export const whatsapp = 'https://wa.me/639760014538';
export const booking = 'https://calendly.com/shopifydev-mj/30min';
export const app = 'https://apps.shopify.com/shoptimize-pro';
export const updated = '2026-12-25';
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
export const json = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
export const dateLabel = (date) => new Intl.DateTimeFormat('en-PH', {
  dateStyle: 'long', timeZone: 'UTC'
}).format(new Date(date + 'T00:00:00Z'));

export const person = {
  '@type': 'Person',
  '@id': SITE + '/#person',
  name,
  alternateName: 'Mark Jason',
  jobTitle: 'Senior Shopify Developer',
  url: SITE + '/about/',
  image: SITE + '/images/jason-portrait.jpg',
  address: { '@type': 'PostalAddress', addressLocality: 'Dagupan City', addressCountry: 'PH' },
  sameAs: [partner, linkedIn],
  knowsAbout: ['Shopify theme development', 'Shopify Plus', 'Core Web Vitals', 'Ecommerce conversion optimization', 'Store migrations']
};

// Puts the stylesheets inside the page, so the first paint needs no second round trip.
// Only for pages at the site root: ../ addresses in the CSS become root-relative.
export const inlineStyles = (...files) => `<style>${files.map(file => readFileSync(new URL('../css/' + file, import.meta.url), 'utf8')).join('')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/ ?([{};]) ?/g, '$1')
  .replaceAll(';}', '}')
  .replaceAll('url(../', 'url(')}</style>`;

// Fetches a page when the visitor points at its link, so the click feels instant.
const prefetchRules = json({ prefetch: [{
  where: { and: [{ href_matches: '/*' }, { not: { selector_matches: 'a[href$=".pdf"], a[href$=".xml"], a[href*="images/"]' } }] },
  eagerness: 'moderate'
}] });

const navigation = [
  ['case-studies/', 'Work', 'work'],
  ['services/', 'Services', 'services'],
  ['insights/', 'Insights', 'insights'],
  ['about/', 'About', 'about'],
  ['contact/', 'Contact', 'contact']
];

export function pageHead({ title, description, url, root, active, graph, article, noindex, canonical = url, image, imageAlt, styles, extraHead = '' }) {
  const preview = image || 'images/portfolio-preview.jpg';
  const previewAlt = imageAlt || 'Hey! JSON. Mark Jason Nastor, Shopify developer in the Philippines.';
  const links = navigation.map(([path, label, section]) =>
    `<li><a href="${root}${path}"${url === SITE + '/' + path ? ' aria-current="page"' : active === section ? ' class="current-section"' : ''}>${label}</a></li>`).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#08090a">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="author" content="${name}">
  <meta name="robots" content="${noindex ? 'noindex' : 'max-image-preview:large'}">
  ${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ''}
  <meta property="og:type" content="${article ? 'article' : 'website'}">
  <meta property="og:site_name" content="${brand}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(url)}">
  <meta property="og:image" content="${esc(SITE + '/' + preview)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(previewAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" sizes="96x96" href="${root}images/logo-96.png">
  <link rel="apple-touch-icon" href="${root}images/jason_logo.png">
  <link rel="alternate" type="application/rss+xml" title="Shopify Insights by Mark Jason Nastor" href="${root}insights/feed.xml">
  ${styles || `<link rel="stylesheet" href="${root}css/portfolio.css">`}
  ${extraHead ? extraHead + '\n  ' : ''}<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': graph })}</script>
  <script src="${root}js/portfolio.js" defer${analyticsId && !noindex ? ` data-analytics-id="${analyticsId}"` : ''}></script>
  <script type="speculationrules">${prefetchRules}</script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <nav class="wrap site-nav" aria-label="Main">
      <a class="wordmark" href="${root}" aria-label="${brand} by ${name}, home"><img src="${root}images/logo-96.png" alt="" width="26" height="26"> <span><em>Hey!</em> JSON<span class="brand-dot">.</span></span></a>
      <ul class="desktop-links">${links}</ul>
      <a class="button button-small header-cta" href="${root}contact/#book" data-event="booking_cta_click">Book a call <span aria-hidden="true">↗</span></a>
      <details class="mobile-menu">
        <summary aria-label="Menu"><span class="menu-icon" aria-hidden="true"></span></summary>
        <ul>${links}</ul>
      </details>
    </nav>
  </header>
`;
}

export function pageFoot(root, { chat = true } = {}) {
  return `<footer class="site-footer">
    <div class="wrap footer-grid">
      <div><a class="wordmark" href="${root}"><span><em>Hey!</em> JSON<span class="brand-dot">.</span></span></a>
        <p>${name} · Shopify developer in Dagupan City, Philippines.</p>
      </div>
      <nav aria-label="Footer">
        <a href="${root}shopify-developer-philippines/">Philippines</a>
        <a href="${root}reviews/">Reviews</a>
        <a href="${linkedIn}" data-event="linkedin_click">LinkedIn</a>
        <a href="${root}insights/feed.xml">RSS</a>
      </nav>
    </div>
  </footer>
  ${chat ? `<button class="chat-launch button" type="button" data-chat-open aria-haspopup="dialog" hidden>Ask Hey! JSON <span aria-hidden="true">↗</span></button>
  <dialog class="site-chat" id="site-chat" aria-labelledby="chat-title" data-root="${root}"${chatEndpoint ? ` data-endpoint="${esc(chatEndpoint)}"` : ''}>
    <header class="chat-header">
      <div><h2 id="chat-title">Ask Hey! JSON</h2><p>Mark’s portfolio assistant</p></div>
      <button class="chat-close" type="button" aria-label="Close chat" autofocus>×</button>
    </header>
    <div class="chat-log" role="log" aria-label="Chat messages">
      <div class="chat-message chat-reply"><p>Hey! I’m Mark’s site assistant. What are you working on? You can tell me about your store or ask me a quick Shopify question.</p></div>
    </div>
    <div class="chat-tools">
      <div class="chat-suggestions" aria-label="Suggested questions"></div>
      <p class="chat-status" role="status"></p>
      <form class="chat-form">
        <label class="chat-label" for="chat-question">Your Shopify question</label>
        <input id="chat-question" name="question" placeholder="Ask a question…" maxlength="350" autocomplete="off" required>
        <button type="submit">Send</button>
      </form>
      <p class="chat-note">${chatEndpoint ? 'Some replies use OpenAI. Keep private details out of chat.' : 'Questions about your Shopify project?'} <a href="${root}contact/">Contact Mark</a></p>
    </div>
  </dialog>` : ''}
</body>
</html>
`;
}

export function breadcrumbSchema(crumbs) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', SITE + '/'], ...crumbs].map(([label, url], index) => ({
      '@type': 'ListItem', position: index + 1, name: label, item: url
    }))
  };
}
