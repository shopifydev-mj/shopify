const homeMotion = matchMedia('(prefers-reduced-motion: no-preference)');
const heroPointer = matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)');
const homeEase = 'cubic-bezier(.22, 1, .36, 1)';

function addHeroMotion(hero) {
  let spotlightFrame = 0;
  let pointer;

  hero.addEventListener('pointermove', (event) => {
    if (!heroPointer.matches || event.pointerType !== 'mouse') return;
    pointer = event;
    if (spotlightFrame) return;
    spotlightFrame = requestAnimationFrame(() => {
      spotlightFrame = 0;
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty('--spot-x', `${pointer.clientX - rect.left}px`);
      hero.style.setProperty('--spot-y', `${pointer.clientY - rect.top}px`);
      hero.classList.add('is-lit');
    });
  }, { passive: true });

  function hideSpotlight() {
    cancelAnimationFrame(spotlightFrame);
    spotlightFrame = 0;
    hero.classList.remove('is-lit');
  }
  hero.addEventListener('pointerleave', hideSpotlight);
  heroPointer.addEventListener('change', hideSpotlight);

  hero.querySelectorAll('.hero-actions .button').forEach((button) => {
    let bounds;
    function resetPull() {
      bounds = undefined;
      button.style.removeProperty('--pull-x');
      button.style.removeProperty('--pull-y');
    }
    button.addEventListener('pointerenter', () => {
      if (heroPointer.matches) bounds = button.getBoundingClientRect();
    });
    button.addEventListener('pointermove', (event) => {
      if (!bounds || event.pointerType !== 'mouse') return;
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      button.style.setProperty('--pull-x', `${Math.max(-5, Math.min(5, x * 10))}px`);
      button.style.setProperty('--pull-y', `${Math.max(-4, Math.min(4, y * 8))}px`);
    }, { passive: true });
    button.addEventListener('pointerleave', resetPull);
    heroPointer.addEventListener('change', resetPull);
  });
}

function revealHomeSections() {
  if (!('IntersectionObserver' in window)) return;
  const sections = document.querySelectorAll(
    '.home [data-reveal], .home .work-rows li, .home .rv-carousel, #stack .link-list li, #insights .link-list li'
  );
  const observer = new IntersectionObserver((entries) => {
    entries.filter(entry => entry.isIntersecting).forEach(({ target }, index) => {
      if (homeMotion.matches) {
        target.style.setProperty('--arrive-delay', `${Math.min(index, 4) * 45}ms`);
        target.classList.add('motion-arrived');
      }
      observer.unobserve(target);
    });
  });
  sections.forEach(section => observer.observe(section));
}

function addWorkPreviews(viewport) {
  const workLinks = [...document.querySelectorAll('[data-work-preview]')];
  const desktop = matchMedia('(min-width: 781px)');
  let activeLink = workLinks[0];
  let activeImage = viewport.querySelector('[data-work-image]');
  let ticket = 0;
  let queued;
  let fade;

  async function showPreview(link, request) {
    const incoming = new Image();
    incoming.alt = '';
    incoming.decoding = 'async';
    incoming.src = link.dataset.workPreview;
    try {
      await incoming.decode();
    } catch {
      return;
    }
    if (request !== ticket || !desktop.matches) return;

    fade?.finish();
    const previous = activeImage;
    previous.removeAttribute('data-work-image');
    incoming.setAttribute('data-work-image', '');
    viewport.append(incoming);
    activeImage = incoming;
    activeLink.classList.remove('is-previewed');
    activeLink = link;
    activeLink.classList.add('is-previewed');

    if (homeMotion.matches && typeof incoming.animate === 'function') {
      fade = incoming.animate([
        { opacity: 0, transform: 'scale(1.015)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 320, easing: homeEase });
      fade.finished.then(() => previous.remove(), () => previous.remove());
    } else {
      previous.remove();
    }
  }

  function preview(link, delay = 0) {
    clearTimeout(queued);
    const request = ++ticket;
    if (!desktop.matches || link === activeLink) return;
    if (delay) queued = setTimeout(() => showPreview(link, request), delay);
    else showPreview(link, request);
  }

  workLinks.forEach((link) => {
    link.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') preview(link, 70);
    });
    link.addEventListener('focus', () => preview(link));
  });
  homeMotion.addEventListener('change', () => fade?.finish());
}

function playServiceIcons(cards) {
  if (!('IntersectionObserver' in window)) return;
  const hover = matchMedia('(hover: hover)');

  // With a mouse, each scene plays once on arrival, then on hover.
  const arrival = new IntersectionObserver((entries) => {
    entries.filter(entry => entry.isIntersecting).forEach(({ target }, index) => {
      arrival.unobserve(target);
      if (!homeMotion.matches || !hover.matches) return;
      setTimeout(() => target.classList.add('is-playing'), 250 + index * 160);
      setTimeout(() => target.classList.remove('is-playing'), 2350 + index * 160);
    });
  }, { threshold: .6 });

  // On touch screens, a scene plays while its card is near the middle of the screen.
  const passing = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!hover.matches) target.classList.toggle('is-playing', isIntersecting && homeMotion.matches);
    });
  }, { rootMargin: '-30% 0px -30% 0px' });

  cards.forEach((card) => {
    arrival.observe(card);
    passing.observe(card);
  });
}

// On phones the problem picker is a list: a second tap closes an answer, and
// opening one keeps the tapped row in place when the answer above it closes.
function addProblemPicker(picker) {
  const phone = matchMedia('(max-width: 740px)');
  const choices = [...picker.querySelectorAll('[name="problem"]')];
  let open = choices.find(choice => choice.checked);
  let rowTop;

  function rememberRow(event) {
    if (event.target.name === 'problem') rowTop = event.target.getBoundingClientRect().top;
  }
  function showFirst() {
    if (!phone.matches && !choices.some(choice => choice.checked)) {
      open = choices[0];
      open.checked = true;
    }
  }

  picker.addEventListener('pointerdown', rememberRow);
  picker.addEventListener('click', ({ target }) => {
    if (target.name !== 'problem') return;
    if (phone.matches && target === open) {
      target.checked = false;
      open = undefined;
    } else {
      open = target;
    }
    if (phone.matches && rowTop !== undefined) {
      scrollBy({ top: target.getBoundingClientRect().top - rowTop, behavior: 'instant' });
    }
    rowTop = undefined;
  });
  phone.addEventListener('change', showFirst);
  showFirst();
}

const animatedHero = document.querySelector('.hero-body');
if (animatedHero) addHeroMotion(animatedHero);
revealHomeSections();
playServiceIcons(document.querySelectorAll('.home-services .link-list a'));
const problemPicker = document.querySelector('.picker');
if (problemPicker) addProblemPicker(problemPicker);
const projectPreview = document.querySelector('.work-preview');
if (projectPreview) addWorkPreviews(projectPreview);
