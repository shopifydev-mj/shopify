import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { ROOT, esc, json, partner } from './site-layout.mjs';

const reviews = JSON.parse(readFileSync(join(ROOT, '_content/shopify-reviews.json'), 'utf8'));
const slides = await Promise.all(reviews.map(async ({ image, ...review }) => {
  const path = 'images/reviews/partners/' + image;
  const { width, height } = await sharp(join(ROOT, path)).metadata();
  return { ...review, path, width, height };
}));

export const reviewCount = slides.length;
export const reviewAverage = (slides.reduce((total, review) =>
  total + review.communication + review.quality, 0) / (2 * reviewCount)).toFixed(1);

export function reviewCarousel(root, heading = 'h2') {
  const first = slides[0];
  const firstImage = esc(root + first.path);
  const merchant = esc(first.merchant);
  const rating = (first.communication + first.quality) / 2;
  const title = heading === 'h1' ? 'h1' : 'h2';
  return `<div class="review-heading">
    <${title} id="shopify-review-heading">Trusted by <em>Shopify Merchants</em><br> Worldwide</${title}>
    <p>${reviewAverage} average rating across ${reviewCount} verified Shopify Partner reviews.</p>
  </div>
  <div class="rv-carousel" role="region" aria-roledescription="carousel" aria-label="Shopify Partner reviews" data-review-carousel>
    <button class="rv-nav rv-prev" type="button" aria-label="Previous review" aria-controls="active-review" data-review-step="-1" hidden><span aria-hidden="true">‹</span></button>
    <article id="active-review" class="rv-card" aria-roledescription="slide" aria-label="1 of ${reviewCount}">
      <div class="rv-info">
        <span class="rv-quote" aria-hidden="true">“</span>
        <p class="rv-verified"><span aria-hidden="true">✓</span> Verified Shopify Partners review</p>
        <${title === 'h1' ? 'h2' : 'h3'} class="rv-store" data-review-merchant>${merchant}</${title === 'h1' ? 'h2' : 'h3'}>
        <div class="rv-stars" role="img" aria-label="Rated ${rating} out of 5" style="--star-fill: ${rating * 20}%" data-review-rating>
          <span aria-hidden="true">★★★★★</span>
        </div>
        <dl class="rv-scores">
          <div><dt>Communication</dt><dd data-review-communication>${first.communication}/5</dd></div>
          <div><dt>Quality of work</dt><dd data-review-quality>${first.quality}/5</dd></div>
        </dl>
      </div>
      <figure class="rv-shot">
        <a href="${firstImage}" target="_blank" rel="noopener" aria-label="Open the full review screenshot for ${merchant} in a new tab" data-review-image-link>
          <img src="${firstImage}" width="${first.width}" height="${first.height}" alt="Shopify Partner review for ${merchant}" loading="lazy" decoding="async">
        </a>
      </figure>
    </article>
    <button class="rv-nav rv-next" type="button" aria-label="Next review" aria-controls="active-review" data-review-step="1" hidden><span aria-hidden="true">›</span></button>
    <div class="rv-meta" data-review-meta hidden>
      <p class="rv-count" data-review-count>01 / ${reviewCount}</p>
      <button class="rv-play" type="button" aria-label="Play reviews" data-review-play hidden>Play</button>
    </div>
    <p class="rv-live" role="status"></p>
    <script type="application/json" data-review-slides>${json(slides.map(slide => ({ ...slide, path: root + slide.path })))}</script>
  </div>
  <p class="review-source"><a href="${partner}" data-event="partner_profile_click">Read all ${reviewCount} reviews on Shopify <span aria-hidden="true">↗</span></a></p>`;
}
