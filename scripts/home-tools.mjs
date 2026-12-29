// Homepage partner band and problem picker. Styles: css/home-tools.css.
import { reviewAverage, reviewCount } from './review-carousel.mjs';

const arrow = '<span aria-hidden="true">↗</span>';

/* ---------- Partner section. Quotes are word for word from the review screenshots they link to. ---------- */
const quotes = [
  ['Working with Mark has been one of the best decisions I’ve made as a new business owner.', 'Kia and George Pet Kitchen', 'review-27.webp'],
  ['Mark has been with us for years now and I could not recommend him enough!', 'Stojo Products Inc.', 'review-08.webp'],
  ['He made it work: truly an awesome job.', 'Gordon Thread Painting', 'review-33.webp']
];
export const partnerSection = () => `<section class="partner-band" aria-labelledby="partner-heading">
  <div class="wrap partner-layout">
    <div class="partner-status">
      <h2 id="partner-heading"><img src="images/logos/shopify-bag-white.png" alt="" width="36" height="41">Shopify Select Partner</h2>
      <p class="partner-score"><span class="partner-stars" aria-hidden="true">★★★★★</span> <strong>${reviewAverage}</strong> from ${reviewCount} Shopify Partner reviews</p>
      <p>Partner since 2021. 300+ Shopify stores supported.</p>
      <a class="text-link" href="reviews/">Read the reviews ${arrow}</a>
    </div>
    <ul class="partner-quotes">${quotes.map(([quote, client, image]) => `
      <li><blockquote><p>“${quote}”</p></blockquote><p><a href="images/reviews/partners/${image}" target="_blank" rel="noopener" aria-label="${client}: open the original review in a new tab">${client} ${arrow}</a></p></li>`).join('')}
    </ul>
  </div>
</section>`;

/* ---------- Problem picker: plain radio buttons and CSS, so it works without JavaScript. ---------- */
const problems = [
  ['speed', 'My pages load slowly', 'shopify-speed-optimization', 'I’d open the pages your customers use most, on a phone, and find what holds them up.',
    ['Images, fonts and scripts that delay the main content', 'Apps and tracking that load where nobody uses them', 'How fast the cart, filters and variant buttons respond'],
    'roam-socks', 'ROAM Socks', 'A store I redesigned and still look after, speed included.'],
  ['sales', 'People visit but don’t buy', 'shopify-cro', 'I’d walk the path from product page to checkout the way a new customer would.',
    ['Whether the offer, price and delivery are clear', 'Bundles and subscriptions that confuse more than they sell', 'Where shoppers drop off, if you have the data'],
    'la-petite-creme', 'La Petite Crème', 'A menu by need, and an easy first order from $8.99.'],
  ['move', 'I’m moving to Shopify', 'shopify-migrations', 'I’d sort out your catalog and old links before anyone touches the design.',
    ['Products, collections and apps worth bringing over', 'Which old addresses need to lead somewhere new', 'Payment, shipping and checkout tests before launch'],
    'fiesta-furnishings', 'Fiesta Furnishings', '2,216 products moved from WooCommerce to Shopify.'],
  ['options', 'My products are hard to configure', 'shopify-development', 'I’d map your options first, then tell you if an app is enough or you need custom code.',
    ['How many combinations you really have', 'Which options don’t work together', 'What can’t be priced until you quote it'],
    'gordon-thread-painting', 'Gordon Thread Painting', 'A product customizer with a live preview.'],
  ['care', 'Nobody looks after my store', 'shopify-support', 'I’d fix what’s broken, then work through a list you and I keep in order.',
    ['Theme and app updates that are overdue', 'Pages your team can’t edit on their own', 'What needs testing before your next sale'],
    'homestead-supplier', 'Homestead Supplier', 'Five years of development on a store with 1,057 products.']
];
export const problemPicker = () => `<section class="wrap section" id="problem" aria-labelledby="problem-heading">
  <form class="picker" autocomplete="off">
    <div class="picker-group" role="radiogroup" aria-labelledby="problem-heading">
      <h2 id="problem-heading">What’s slowing your store <em>down?</em></h2>
      <div class="picker-options">${problems.map(([id, label], i) => `
        <label style="--i:${i + 1}"><input type="radio" name="problem" value="${id}"><span>${label}</span></label>`).join('')}
      </div>
    </div>
    <div class="picker-answers">${problems.map(([id, , service, plan, checks, study, client, line], i) => `
      <div class="picker-answer" data-answer="${id}" style="--i:${i + 1}">
        <div>
          <h3>${plan}</h3>
          <ul>${checks.map(check => `<li>${check}</li>`).join('')}</ul>
          <div class="actions"><a class="button" href="contact/#book" data-event="booking_cta_click" data-content-id="${service}">Book a free call ${arrow}</a><a class="text-link" href="services/${service}/">How I do this ${arrow}</a></div>
        </div>
        <a class="picker-study" href="case-studies/${study}/" data-event="case_study_click" data-content-id="${study}">
          <img src="images/case-studies/${study}-800.webp" width="800" height="500" alt="" loading="lazy" decoding="async">
          <span><strong>${client} ${arrow}</strong>${line}</span>
        </a>
      </div>`).join('')}
    </div>
  </form>
</section>`;
