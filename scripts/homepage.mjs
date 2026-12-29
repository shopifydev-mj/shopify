import { readFileSync } from 'node:fs';
import { app, email, esc, linkedIn, partner, whatsapp } from './site-layout.mjs';
import { serviceIcons } from './service-icons.mjs';
import { reviewAverage, reviewCarousel, reviewCount } from './review-carousel.mjs';

export const hire = (root, topic) => `<section class="hire-band" id="contact">
  <div class="wrap section">
    <h2>${topic ? 'Want help with this?' : 'Have a Shopify project in mind?'}</h2>
    <p>${topic ? 'Share your store URL, what you need help with and when you’d like to start.' : 'Send me your store URL and tell me what you’d like to fix, build, or move to Shopify.'}</p>
    <div class="actions"><a class="button" href="${root}contact/${topic ? '?topic=' + encodeURIComponent(topic) + '#inquiry' : ''}" data-event="inquiry_cta_click"${topic ? ` data-content-id="${esc(topic)}"` : ''}>Tell me about your store <span aria-hidden="true">↗</span></a></div>
  </div>
</section>`;

export function linkList(items) {
  return `<ul class="link-list">${items.map(({ url, title, description, event, id, icon }) =>
    `<li><a href="${esc(url)}"${event ? ` data-event="${event}" data-content-id="${esc(id)}"` : ''}>${icon ? serviceIcons[icon] + '<span class="service-copy">' : ''}<strong>${esc(title)} <span aria-hidden="true">↗</span></strong>${description ? (icon ? `<span class="service-text">${esc(description)}</span>` : `<p>${esc(description)}</p>`) : ''}${icon ? '</span>' : ''}</a></li>`).join('\n')}</ul>`;
}

const moreWork = readFileSync(new URL('../_content/home-more-work.html', import.meta.url), 'utf8');
const faq = JSON.parse(readFileSync(new URL('../js/chat-knowledge.json', import.meta.url), 'utf8')).filter(entry => entry.faq);
const faqMidpoint = Math.ceil(faq.length / 2);
export const projects = [
  ['juno-tenders', 'JUNO Tenders', 'A boat configurator with quotes and down payments', 500],
  ['roam-socks', 'ROAM Socks', 'One sock, four ways to buy it', 500],
  ['fiesta-furnishings', 'Fiesta Furnishings', 'Moved 2,216 furniture products from WooCommerce to Shopify', 500],
  ['malani-perfumes', 'Malani Perfumes', 'Retail and wholesale in one Shopify store', 395],
  ['via-artists', 'VIA Artists', 'Made a large fashion catalog easier to browse', 396],
  ['gordon-thread-painting', 'Gordon Thread Painting', 'Product customizer with a live preview', 395],
  ['traumapet', 'TraumaPet', 'Conversion work for stores in two countries', 500],
  ['cowboy-kenny-coffee', 'Cowboy Kenny Coffee', 'A new store with a monthly coffee subscription', 398]
];
const [featured] = projects;

function workRows() {
  return projects.map(([slug, client, description], index) => `<li>
    <a href="case-studies/${slug}/" data-event="case_study_click" data-content-id="${slug}" data-work-preview="images/case-studies/${slug}-800.webp"${index === 0 ? ' class="is-previewed"' : ''}>
      <img src="images/home-work/${slug}.webp" width="288" height="180" alt="" loading="lazy" decoding="async">
      <span class="work-name">${client}</span>
      <span class="work-description">${description}</span>
      <span class="work-arrow" aria-hidden="true">↗</span>
    </a>
  </li>`).join('\n');
}

function serviceRows(services) {
  const copy = {
    'shopify-development': ['Build or redesign a store', 'Custom Shopify themes, editable sections, and product builders.', 'storefront'],
    'shopify-cro': ['Make your store easier to buy from', 'Clearer offers, product pages, and mobile buying flows.', 'shopping-cart'],
    'shopify-speed-optimization': ['Fix a slow storefront', 'Find which apps, scripts, or theme code are slowing down real pages.', 'gauge'],
    'shopify-migrations': ['Move your store to Shopify', 'Bring your catalog across and map old URLs before the switch.', 'arrows-left-right'],
    'shopify-support': ['Keep your store running', 'Get ongoing help with theme updates, campaigns, and issues that come up.', 'wrench']
  };
  const rows = services.map(service => {
    const [title, description, icon] = copy[service.slug] || [service.title, service.description];
    return { title, description, icon, url: service.path };
  });
  rows.push({
    title: 'Get an AI-assisted Shopify audit',
    description: 'I use AI to spot potential issues with product pages, offers, and mobile shopping. I review the findings and tell you what to fix first.',
    url: 'ai-shopify-development/',
    icon: 'scan'
  });
  return linkList(rows);
}

export function featuredBy(inHero = false, root = '') {
  const loading = inHero ? 'eager' : 'lazy';
  return `<div class="featured-by${inHero ? ' hero-featured-by' : ''}">
    <span>Featured by</span>
    <a href="https://seowill.com/pages/partner/mark-nastor"><img src="${root}images/logos/seowill.svg" width="117" height="22" alt="SEOWILL" loading="${loading}"></a>
    <a href="https://glood.ai/shopify-experts/mark-ecommerce-growth-strategist-web-designer-developer"><img src="${root}images/logos/glood-ai.svg" width="76" height="26" alt="glood.ai" loading="${loading}"></a>
    <a href="https://www.shopdigest.com/mark54"><img src="${root}images/logos/shopdigest-white.png" width="149" height="28" alt="ShopDigest" loading="${loading}"></a>
  </div>`;
}

export function homepage(articles, services) {
  return `<main id="main" class="home">
  <section class="home-hero" id="top" aria-labelledby="hero-title">
    <div class="wrap hero-body">
      <div class="hero-pointer-glow" aria-hidden="true"></div>
      <p class="hero-mark"><span class="hero-hey">Hey!</span> <span class="hero-word-window"><span class="hero-word">JS<span class="hero-letter-o">O<span class="hero-portrait"><img src="images/jason-portrait.jpg" width="640" height="800" alt=""></span></span>N<span class="brand-dot">.</span></span></span></p>
      <h1 id="hero-title">Shopify and <em>everything around it.</em></h1>
      <p class="home-intro">I’m Mark, a senior Shopify developer. I also do the design, SEO and AI work around your store, and I manage the project from first call to launch.</p>
      <div class="actions hero-actions">
        <a class="button" href="#projects">View selected work <span aria-hidden="true">↓</span></a>
        <a class="button button-outline" href="contact/#book" data-event="booking_cta_click">Book a free call <span aria-hidden="true">↗</span></a>
      </div>
      ${featuredBy(true)}
      <a class="hero-scroll-cue" href="#projects" aria-label="Scroll to selected work"><span aria-hidden="true"></span></a>
    </div>
    <div class="hero-proof">
      <div class="wrap proof-inner">
        <a href="${partner}" data-event="partner_profile_click" class="partner-name"><img src="images/logos/shopify-bag-white.png" alt="" width="24" height="27">Shopify Select Partner</a>
        <a href="#reviews"><span class="proof-rating" aria-hidden="true">★</span> ${reviewAverage} from ${reviewCount} Shopify Partner reviews</a>
        <span>300+ Shopify stores supported</span>
      </div>
    </div>
  </section>

  <section class="wrap section work-section" id="projects">
    <div class="section-head" data-reveal>
      <h2>Selected <em>work</em></h2>
      <a class="text-link" href="case-studies/">See all case studies <span aria-hidden="true">↗</span></a>
    </div>
    <div class="work-grid">
      <ul class="work-rows">${workRows()}</ul>
      <figure class="work-preview" aria-hidden="true" data-reveal>
        <img src="images/case-studies/${featured[0]}-800.webp" width="800" height="${featured[3]}" alt="" loading="lazy" decoding="async" data-work-image>
      </figure>
    </div>
    <details class="more-work">
      <summary>More stores I’ve worked on</summary>
      ${moreWork}
    </details>
  </section>

  <section class="tinted" id="services" aria-labelledby="services-heading">
    <div class="wrap section home-services" id="stack">
      <div class="section-head home-services-head" data-reveal>
        <h2 id="services-heading">How I can <em>help</em></h2>
        <div>
          <p class="section-intro">Tell me what’s getting in your team’s way. I’ll help scope the work and show you how to manage the changes when it’s done.</p>
          <a class="text-link" href="services/">Explore Shopify services <span aria-hidden="true">↗</span></a>
        </div>
      </div>
      ${serviceRows(services)}
    </div>
  </section>

  <section class="wrap section" id="reviews" aria-labelledby="shopify-review-heading">
    ${reviewCarousel('./')}
  </section>

  <section class="tinted" id="about">
    <div class="wrap section about-home">
      <figure class="about-photo" data-reveal>
        <img src="images/jason-portrait.jpg" width="640" height="800" alt="Mark Jason Nastor" loading="lazy" decoding="async">
        <figcaption class="caption">Dagupan City, Philippines · Working worldwide</figcaption>
      </figure>
      <div data-reveal>
        <h2>Hey, I’m <em>Mark.</em></h2>
        <p class="section-intro">I’ve worked in web development for 10+ years and have been a Shopify Partner since 2021. My work ranges from building custom buying flows to helping a small team keep its store ready for the next sale.</p>
        <p class="section-intro">You work with me directly. We agree on the scope, review changes on a preview theme and test the buying flow before release.</p>
        <div class="actions" id="journey"><a class="text-link" href="about/">About me and my experience <span aria-hidden="true">↗</span></a><a class="text-link" href="cv/mark-jason-nastor-cv-2026.pdf">Download CV</a></div>
        ${featuredBy()}
      </div>
    </div>
  </section>

  <section class="wrap section" id="shoptimizepro" aria-labelledby="ai-work-heading">
    <div class="app-feature" data-reveal>
      <img src="images/website/project/shoptimize-pro-banner.webp" alt="ShoptimizePro CRO Roadmap for Shopify" width="666" height="374" loading="lazy" decoding="async">
      <div>
        <h2 id="ai-work-heading">How I use <em>AI with Shopify</em></h2>
        <p class="section-intro">I use AI to investigate bugs, explore fixes and plan what to test. I also built ShoptimizePro to turn storefront audit findings into a list of changes a merchant can work through.</p>
        <div class="actions">
          <a class="button" href="ai-shopify-development/">See my AI workflow <span aria-hidden="true">↗</span></a>
          <a class="text-link" href="${app}" data-event="app_store_click">View ShoptimizePro <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </div>
  </section>

  <section class="tinted" id="insights">
    <div class="wrap section split-section">
      <div data-reveal><h2>Shopify <em>insights</em></h2><p class="section-intro">Practical notes from real Shopify work.</p><div class="actions"><a class="text-link" href="insights/">Read all guides <span aria-hidden="true">↗</span></a></div></div>
      ${linkList(articles.slice(0, 3).map(article => ({ title: article.title, description: article.description, url: article.path })))}
    </div>
  </section>

  <section class="wrap section" id="faq" aria-labelledby="faq-heading">
    <div class="section-head" data-reveal>
      <h2 id="faq-heading">Common <em>questions</em></h2>
      <button class="button button-outline" type="button" data-chat-open aria-haspopup="dialog" hidden>Ask in chat <span aria-hidden="true">↗</span></button>
    </div>
    <div class="home-faq">
      ${[faq.slice(0, faqMidpoint), faq.slice(faqMidpoint)].map(group => `<div>
        ${group.map(({ question, answer, path, link }) => `<details><summary>${esc(question)}</summary><p>${esc(answer)} <a href="${esc(path)}">${esc(link)}</a>.</p></details>`).join('\n        ')}
      </div>`).join('\n      ')}
    </div>
  </section>

  <section class="hire-band" id="contact" aria-labelledby="home-contact-heading">
    <div class="wrap section home-contact" data-reveal>
      <h2 id="home-contact-heading">Let’s talk about your <em>store.</em></h2>
      <div>
        <p>Send me your store URL and one thing you want to improve. We can talk through the next step on a free 30-minute call.</p>
        <div class="actions">
          <a class="button" href="contact/#book" data-event="booking_cta_click">Book a free call <span aria-hidden="true">↗</span></a>
          <div class="home-contact-links">
            <a class="text-link" href="mailto:${email}" data-event="email_click"><span class="contact-icon" data-icon="envelope-simple" aria-hidden="true"></span>Email me</a>
            <a class="text-link" href="${whatsapp}" data-event="whatsapp_click"><span class="contact-icon" data-icon="whatsapp-logo" aria-hidden="true"></span>WhatsApp</a>
            <a class="text-link" href="contact/"><span class="contact-icon" data-icon="address-book" aria-hidden="true"></span>Contact options</a>
          </div>
        </div>
      </div>
    </div>
  </section>
</main>`;
}

export function emailLink(email) {
  return `<a href="mailto:${email}" data-event="email_click" data-inquiry-email>${email}</a>`;
}

export function profileLinks() {
  return `<a href="${partner}" data-event="partner_profile_click">Shopify Partner profile</a> · <a href="${linkedIn}" data-event="linkedin_click">LinkedIn</a>`;
}
