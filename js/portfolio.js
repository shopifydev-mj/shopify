const measurementId = document.currentScript?.dataset.analyticsId;

if (measurementId) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { allow_google_signals: false });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
  document.head.append(tag);
}

function record(name, parameters) {
  window.gtag?.('event', name, parameters);
}

function trackLink(event) {
  const link = event.target instanceof Element ? event.target.closest('a[data-event]') : null;
  if (link) record(link.dataset.event, { content_id: link.dataset.contentId });
}

document.addEventListener('click', trackLink);
document.addEventListener('auxclick', (event) => {
  if (event.button === 1) trackLink(event);
});

const siteChat = document.getElementById('site-chat');
if (siteChat && typeof siteChat.showModal === 'function') {
  document.querySelectorAll('[data-chat-open]').forEach((button) => {
    button.hidden = false;
    button.addEventListener('click', async () => {
      try {
        const { openChat } = await import('./site-chat.js');
        openChat(button);
      } catch {
        location.href = new URL(siteChat.dataset.root + 'contact/', document.baseURI).href;
      }
    });
  });
}

const mobileMenu = document.querySelector('.mobile-menu');
if (mobileMenu) {
  const mobile = window.matchMedia('(max-width: 740px)');
  mobileMenu.addEventListener('click', (event) => {
    if (event.target.closest('a')) mobileMenu.open = false;
  });
  mobile.addEventListener('change', () => { mobileMenu.open = false; });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenu.open) {
      mobileMenu.open = false;
      mobileMenu.querySelector('summary').focus();
    }
  });
}

const reviewCarousel = document.querySelector('[data-review-carousel]');
if (reviewCarousel) {
  const slides = JSON.parse(reviewCarousel.querySelector('[data-review-slides]').textContent);
  const card = reviewCarousel.querySelector('#active-review');
  const merchant = card.querySelector('[data-review-merchant]');
  const rating = card.querySelector('[data-review-rating]');
  const communication = card.querySelector('[data-review-communication]');
  const quality = card.querySelector('[data-review-quality]');
  const screenshot = card.querySelector('[data-review-image-link]');
  const image = screenshot.querySelector('img');
  const count = reviewCarousel.querySelector('[data-review-count]');
  const status = reviewCarousel.querySelector('[role="status"]');
  const play = reviewCarousel.querySelector('[data-review-play]');
  const reviewMotion = matchMedia('(prefers-reduced-motion: no-preference)');
  let index = 0;
  let slideMotion;
  let touchStart;
  let playing = false;
  let hovered = false;
  let visible = false;
  let timer;

  function scheduleReview() {
    clearTimeout(timer);
    if (playing && visible && !hovered && !document.hidden && !card.contains(document.activeElement)) {
      timer = setTimeout(() => step(1, true), 35000);
    }
  }

  function setPlaying(active) {
    playing = active;
    play.textContent = playing ? 'Pause' : 'Play';
    play.setAttribute('aria-label', playing ? 'Pause reviews' : 'Play reviews');
    scheduleReview();
  }

  function step(direction, automatic = false) {
    index = (index + direction + slides.length) % slides.length;
    const review = slides[index];
    const score = (review.communication + review.quality) / 2;
    const position = `${index + 1} of ${slides.length}`;
    card.setAttribute('aria-label', position);
    merchant.textContent = review.merchant;
    rating.setAttribute('aria-label', `Rated ${score} out of 5`);
    rating.style.setProperty('--star-fill', `${score * 20}%`);
    communication.textContent = `${review.communication}/5`;
    quality.textContent = `${review.quality}/5`;
    screenshot.href = review.path;
    screenshot.setAttribute('aria-label', `Open the full review screenshot for ${review.merchant} in a new tab`);
    image.width = review.width;
    image.height = review.height;
    image.alt = `Shopify Partner review for ${review.merchant}`;
    image.src = review.path;
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${slides.length}`;
    if (!automatic) {
      status.textContent = `Review ${position}. ${review.merchant}. Rated ${score} out of 5.`;
      if (playing) setPlaying(false);
    }
    slideMotion?.cancel();
    if (reviewMotion.matches && typeof card.animate === 'function') {
      slideMotion = card.animate([
        { opacity: .58, transform: `translateX(${direction * 16}px)` },
        { opacity: 1, transform: 'none' }
      ], { duration: 380, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    }
    scheduleReview();
  }

  reviewCarousel.querySelectorAll('[data-review-step]').forEach((button) => {
    button.addEventListener('click', () => step(Number(button.dataset.reviewStep)));
    button.hidden = false;
  });
  reviewCarousel.querySelector('[data-review-meta]').hidden = false;
  reviewCarousel.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  });

  card.addEventListener('touchstart', (event) => {
    touchStart = event.touches.length === 1 ? event.touches[0] : undefined;
  }, { passive: true });
  card.addEventListener('touchcancel', () => { touchStart = undefined; }, { passive: true });
  card.addEventListener('touchend', (event) => {
    if (!touchStart) return;
    const end = [...event.changedTouches].find(touch => touch.identifier === touchStart.identifier);
    const start = touchStart;
    touchStart = undefined;
    if (!end) return;
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (event.cancelable) event.preventDefault();
      step(dx < 0 ? 1 : -1);
    }
  }, { passive: false });

  if ('IntersectionObserver' in window) {
    play.hidden = !reviewMotion.matches;
    play.addEventListener('click', () => setPlaying(!playing));
    reviewMotion.addEventListener('change', () => {
      play.hidden = !reviewMotion.matches;
      if (!reviewMotion.matches) {
        slideMotion?.cancel();
        setPlaying(false);
      }
    });
    card.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      hovered = true;
      scheduleReview();
    });
    card.addEventListener('pointerleave', () => { hovered = false; scheduleReview(); });
    card.addEventListener('focusin', scheduleReview);
    card.addEventListener('focusout', () => queueMicrotask(scheduleReview));
    document.addEventListener('visibilitychange', scheduleReview);
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .15;
      scheduleReview();
    }, { threshold: .15 }).observe(card);
  }
}

const inquiryTopic = document.querySelector('[data-inquiry-topic]');
if (inquiryTopic) {
  const requested = new URLSearchParams(window.location.search).get('topic');
  if ([...inquiryTopic.options].some(option => option.value === requested)) inquiryTopic.value = requested;
  inquiryTopic.closest('label').hidden = false;

  const inquiryEmails = document.querySelectorAll('[data-inquiry-email]');
  const inquiryWhatsApp = document.querySelector('[data-inquiry-whatsapp]');

  function updateInquiryLinks() {
    const topic = inquiryTopic.value;
    const label = topic ? inquiryTopic.selectedOptions[0].textContent.trim() : '';
    const subject = label ? `Shopify inquiry: ${label}` : 'Shopify project inquiry';
    const message = [
      'Hi Mark,',
      '',
      'I have a Shopify project I’d like to discuss.',
      '',
      ...(label ? [`Topic: ${label}`] : []),
      'Store URL:',
      'What I’d like to change:',
      'Target timing:',
      '',
      'Thanks!'
    ].join('\r\n');

    inquiryEmails.forEach((inquiryEmail) => {
      const address = inquiryEmail.href.split('?')[0];
      inquiryEmail.href = `${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
      inquiryEmail.dataset.contentId = topic;
    });
    if (inquiryWhatsApp) {
      const url = new URL(inquiryWhatsApp.href);
      url.searchParams.set('text', message);
      inquiryWhatsApp.href = url.href;
      inquiryWhatsApp.dataset.contentId = topic;
    }
  }

  inquiryTopic.addEventListener('change', updateInquiryLinks);
  updateInquiryLinks();
}

const copyEmail = document.querySelector('[data-copy-email]');
if (copyEmail && navigator.clipboard?.writeText) {
  const status = document.querySelector('[data-copy-status]');
  copyEmail.hidden = false;
  copyEmail.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyEmail.dataset.copyEmail);
      status.textContent = 'Email address copied.';
    } catch {
      status.textContent = 'Copy the address shown next to this button.';
    }
  });
}

const form = document.querySelector('[data-contact-form]');
form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  if (button.disabled) return;
  const status = form.querySelector('[role="status"]');
  button.disabled = true;
  status.removeAttribute('data-error');
  status.textContent = 'Sending your message…';
  const message = new FormData(form);
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: message,
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error('Form endpoint rejected the request.');
    form.reset();
    status.textContent = 'Thanks. Your message was sent to Mark.';
    record('generate_lead', { method: 'contact_form', content_id: message.get('topic') || undefined });
  } catch {
    status.setAttribute('data-error', '');
    status.textContent = 'Your message could not be confirmed. Please try again or use email or WhatsApp.';
  } finally {
    button.disabled = false;
  }
});

const bookingButton = document.querySelector('[data-booking-url]');
if (bookingButton) {
  const widget = document.getElementById('booking-widget');
  const status = document.getElementById('booking-status');
  let loading = false;
  let recordedBooking = false;

  window.addEventListener('message', (event) => {
    if (event.origin !== 'https://calendly.com' || event.source !== widget.querySelector('iframe')?.contentWindow) return;
    if (event.data?.event === 'calendly.event_scheduled' && !recordedBooking) {
      recordedBooking = true;
      record('generate_lead', { method: 'calendly' });
    }
  });

  bookingButton.hidden = false;
  bookingButton.addEventListener('click', () => {
    if (loading) return;
    loading = true;
    bookingButton.disabled = true;
    status.textContent = 'Loading the calendar…';
    record('booking_calendar_open');
    const script = document.createElement('script');
    script.src = 'https://assets.calendly.com/assets/external/widget.js';
    function showFallback() {
      status.textContent = 'The calendar could not load here. Use the Calendly link to pick a time.';
      bookingButton.hidden = true;
    }
    script.addEventListener('load', () => {
      if (!window.Calendly?.initInlineWidget) {
        showFallback();
        return;
      }
      widget.hidden = false;
      window.Calendly.initInlineWidget({ url: bookingButton.dataset.bookingUrl, parentElement: widget });
      const frame = widget.querySelector('iframe');
      if (frame) frame.title = 'Schedule a 30-minute call with Mark on Calendly';
      bookingButton.hidden = true;
      status.textContent = 'Calendar opened below.';
      widget.focus();
    }, { once: true });
    script.addEventListener('error', showFallback, { once: true });
    document.head.append(script);
  });
}
