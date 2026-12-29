// Demo theme editor on the services page. Behaviour: js/theme-editor.js. Styles: css/theme-editor.css.
const art = {
  mug: '<path d="M22 26h36v30a10 10 0 0 1-10 10H32a10 10 0 0 1-10-10z" fill="#c8674a"/><path d="M58 33h6a8 8 0 0 1 0 18h-6" fill="none" stroke="#c8674a" stroke-width="5"/><path d="M34 19q-4-5 0-10M46 19q-4-5 0-10" fill="none" stroke="#b9ae9c" stroke-width="3" stroke-linecap="round"/>',
  bag: '<path d="M24 20h34l5 48H19z" fill="#6d7f5a"/><path d="M24 20h34l1.5 10h-37z" fill="#586847"/><path d="M30 42h22v13H30z" fill="#f3ecdf"/>',
  pot: '<path d="M27 30h30v32a6 6 0 0 1-6 6H33a6 6 0 0 1-6-6z" fill="#3f5873"/><path d="M27 34 14 27l13 21" fill="#3f5873"/><path d="M25 24h34v7H25zM38 16h8v7h-8z" fill="#2e4157"/><path d="M57 36h6a6 6 0 0 1 6 6v10" fill="none" stroke="#3f5873" stroke-width="5" stroke-linecap="round"/>'
};
const picture = (name) => `<svg viewBox="0 0 82 78" aria-hidden="true" focusable="false">${art[name]}</svg>`;
const product = (name, title, price) => `<div class="shop-product"><div class="shop-pic">${picture(name)}</div><p>${title}</p><p class="shop-price">${price}</p></div>`;

const editorSections = [
  ['banner', 'Image banner', `<div class="shop-banner"><div><p class="shop-headline" data-shop-headline>Good coffee, sent weekly.</p><span class="shop-button">Shop now</span></div>${picture('mug')}</div>`],
  ['products', 'Featured products', `<div class="shop-products">${product('mug', 'Clay mug', '$24')}${product('bag', 'House blend', '$18')}${product('pot', 'Pour-over pot', '$42')}</div>
    <div class="shop-bundle" data-shop-bundle hidden><span><strong>Mug + House blend</strong> Buy both and save $6</span><span class="shop-button">Add bundle</span></div>`],
  ['story', 'Image with text', `<div class="shop-story"><div class="shop-pic">${picture('bag')}</div><div><p class="shop-title">Roasted on Tuesdays</p><p>Your story goes here. Your team can rewrite it any time.</p></div></div>`],
  ['signup', 'Email signup', `<div class="shop-signup"><p class="shop-title">Get the next roast first</p><p><span class="shop-field">Email address</span><span class="shop-button">Sign up</span></p></div>`]
];
const colors = [['#1f6b4a', 'Green'], ['#c4472b', 'Red'], ['#2f4fb5', 'Blue'], ['#f2b632', 'Yellow'], ['#1d1d1b', 'Black']];

export const themeEditor = () => `<div class="ed" data-theme-editor role="group" aria-label="Demo theme editor">
  <div class="ed-bar">
    <p><span class="ed-dot" aria-hidden="true"></span> Demo store</p>
    <div class="ed-devices" role="group" aria-label="Preview size">
      <button type="button" data-ed-device="desktop" aria-pressed="true">Desktop</button>
      <button type="button" data-ed-device="phone" aria-pressed="false">Phone</button>
    </div>
    <button class="ed-reset" type="button" data-ed-reset>Reset</button>
  </div>
  <div class="ed-body">
    <div class="ed-panel">
      <p class="ed-label" id="ed-sections">Sections</p>
      <ul class="ed-sections" aria-labelledby="ed-sections">${editorSections.map(([id, label]) => `
        <li data-ed-row="${id}">
          <button class="ed-handle" type="button" aria-label="Move ${label}. Use the up and down arrow keys."><span aria-hidden="true">⠿</span></button>
          <span>${label}</span>
          <button class="ed-eye" type="button" aria-pressed="true" aria-label="Show ${label}"></button>
        </li>`).join('')}
      </ul>
      <label class="ed-label" for="ed-headline">Headline</label>
      <input id="ed-headline" type="text" maxlength="46" value="Good coffee, sent weekly." autocomplete="off">
      <fieldset><legend class="ed-label">Button color</legend>
        <div class="ed-colors">${colors.map(([value, label], i) => `<label style="--c:${value}"><input type="radio" name="ed-color" value="${value}"${i ? '' : ' checked'}><span class="ed-hidden">${label}</span></label>`).join('')}</div>
      </fieldset>
      <label class="ed-switch"><input type="checkbox" data-ed-sticky> <span>Sticky add to cart</span></label>
      <label class="ed-switch"><input type="checkbox" data-ed-bundle> <span>Bundle offer</span></label>
    </div>
    <div class="ed-stage">
      <div class="shop" data-shop>
        <div class="shop-head"><strong>Your Store</strong><span class="shop-links">Shop&ensp; About</span><span>Cart (<span data-shop-cart>0</span>)</span></div>
        <div class="shop-scroll" tabindex="0" role="region" aria-label="Store preview">
          <div data-shop-sections>${editorSections.map(([id, label, html]) => `
            <div class="shop-section" data-shop-section="${id}" data-label="${label}">${html}</div>`).join('')}
          </div>
        </div>
        <div class="shop-sticky" data-shop-sticky hidden><span><strong>House blend</strong> $18</span><button class="shop-button" type="button" data-shop-add>Add to cart</button></div>
      </div>
    </div>
  </div>
  <p class="ed-hidden" role="status" data-ed-status></p>
</div>`;
