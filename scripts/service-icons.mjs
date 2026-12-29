// Homepage service icons. Each one acts out its service; the motion lives in css/home.css.
const svg = (name, body) => `<svg class="service-icon si-${name}" viewBox="0 0 96 96" aria-hidden="true" focusable="false">${body}</svg>`;
const awning = [0, 1, 2, 3, 4].map(i =>
  `<path class="si-flap" style="--i:${i}" d="M${13 + i * 14} 18h14v18a7 7 0 0 1-14 0z" fill="${i % 2 ? 'var(--si-light)' : 'var(--green)'}"/>`).join('');

export const serviceIcons = {
  storefront: svg('storefront', `
    <clipPath id="si-window"><rect x="25" y="48" width="27" height="22" rx="2"/></clipPath>
    <rect x="17" y="30" width="62" height="54" rx="5" fill="var(--si-dark)" stroke="var(--green)" stroke-width="3"/>
    <g clip-path="url(#si-window)">
      <path d="M25 48h27v22H25z" fill="var(--si-glow)"/>
      <circle cx="33" cy="63" r="5" fill="var(--si-dark)"/><path d="M41 57h7v13h-7z" fill="var(--si-dark)"/>
      <g class="si-shutter"><path d="M25 48h27v22H25z" fill="#40532c"/><path d="M25 53.500h27M25 59h27M25 64.500h27" stroke="var(--si-dark)" stroke-width="1.5"/></g>
    </g>
    <path d="M59 82V50a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v32z" fill="var(--green)"/><circle cx="68.5" cy="66" r="1.5" fill="var(--si-dark)"/>
    ${awning}`),
  'shopping-cart': svg('cart', `
    <g class="si-roll">
      <path d="M27 36h53l-7 28H34z" fill="var(--si-dark)"/>
      <rect class="si-item" x="44" y="8" width="18" height="18" rx="3" fill="var(--si-light)"/>
      <path d="M12 24h11l11 40h39l7-28H27" fill="none" stroke="var(--green)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="40" cy="77" r="6" fill="var(--green)"/><circle cx="67" cy="77" r="6" fill="var(--green)"/>
    </g>
    <g class="si-badge"><circle cx="80" cy="25" r="10" fill="var(--green)"/><path d="m75.5 25 3 3.2 6-6.4" fill="none" stroke="var(--si-dark)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></g>`),
  gauge: svg('gauge', `
    <path d="M16.8 74a36 36 0 1 1 62.4 0" pathLength="100" fill="none" stroke="#34432a" stroke-width="9" stroke-linecap="round"/>
    <path class="si-fill" d="M16.8 74a36 36 0 1 1 62.4 0" pathLength="100" fill="none" stroke-width="9" stroke-linecap="round" stroke-dasharray="100 200"/>
    <path class="si-needle" d="M45 56 48 30l3 26z" fill="var(--si-light)" stroke="var(--si-light)" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="48" cy="56" r="7" fill="var(--si-light)"/><circle cx="48" cy="56" r="2.5" fill="var(--si-dark)"/>`),
  'arrows-left-right': svg('move', `
    <path class="si-route" d="M22 40C30 12 66 12 74 40" fill="none" stroke="#62794a" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 6"/>
    <rect x="7" y="48" width="32" height="34" rx="5" fill="none" stroke="#62794a" stroke-width="2.5" stroke-dasharray="5 4"/>
    <rect x="57" y="48" width="32" height="34" rx="5" fill="var(--si-dark)" stroke="var(--green)" stroke-width="3"/>
    ${[[13, 67], [24, 67], [18.5, 56]].map(([x, y], i) => `<g class="si-carry" style="--i:${i}"><rect class="si-hop" x="${x}" y="${y}" width="9" height="9" rx="2" fill="${i === 1 ? 'var(--si-light)' : 'var(--green)'}"/></g>`).join('')}`),
  wrench: svg('gears', `
    <g class="si-gear"><circle cx="38" cy="57" r="25" fill="none" stroke="var(--green)" stroke-width="9" pathLength="20" stroke-dasharray="1 1"/><circle cx="38" cy="57" r="22" fill="var(--green)"/><circle cx="38" cy="57" r="9" fill="var(--si-dark)"/><circle cx="38" cy="42" r="2.5" fill="var(--si-dark)"/></g>
    <g class="si-gear si-gear-small"><circle cx="71" cy="26" r="13.5" fill="none" stroke="var(--si-light)" stroke-width="7" pathLength="14" stroke-dasharray="1 1"/><circle cx="71" cy="26" r="11.5" fill="var(--si-light)"/><circle cx="71" cy="26" r="4.5" fill="var(--si-dark)"/></g>`),
  scan: svg('scan', `
    <rect x="22" y="12" width="52" height="72" rx="6" fill="var(--si-dark)" stroke="#62794a" stroke-width="2.5"/>
    ${[28, 48, 68].map((y, i) => `<circle class="si-dot" style="--i:${i}" cx="34" cy="${y}" r="5"/><path class="si-tick" style="--i:${i}" d="m31.5 ${y} 1.8 1.9 3.4-3.7" fill="none" stroke="var(--si-dark)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M45 ${y - 3}h19M45 ${y + 3}h12" stroke="#62794a" stroke-width="3" stroke-linecap="round"/>`).join('')}
    <g class="si-beam"><path d="M14 4h68v14H14z" fill="url(#si-beam-fill)"/><path d="M12 18h72" stroke="var(--green)" stroke-width="3" stroke-linecap="round"/></g>
    <linearGradient id="si-beam-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a9cf61" stop-opacity="0"/><stop offset="1" stop-color="#a9cf61" stop-opacity=".38"/></linearGradient>`)
};
