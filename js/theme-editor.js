const toolMotion = matchMedia('(prefers-reduced-motion: no-preference)');

/** Slides elements from where they were to where a change puts them. */
function slide(elements, change, skip) {
  const before = new Map(elements.map(element => [element, element.offsetTop]));
  change();
  if (!toolMotion.matches) return;
  before.forEach((top, element) => {
    const moved = top - element.offsetTop;
    if (moved && element !== skip) element.animate([{ transform: `translateY(${moved}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  });
}

function setUpEditor(editor) {
  const list = editor.querySelector('.ed-sections');
  const shop = editor.querySelector('[data-shop]');
  const shopSections = editor.querySelector('[data-shop-sections]');
  const status = editor.querySelector('[data-ed-status]');
  const headline = editor.querySelector('#ed-headline');
  const sticky = editor.querySelector('[data-ed-sticky]');
  const bundle = editor.querySelector('[data-ed-bundle]');
  const cart = editor.querySelector('[data-shop-cart]');
  const devices = [...editor.querySelectorAll('[data-ed-device]')];
  const rows = () => [...list.children];
  const startOrder = rows();
  const sectionFor = row => shopSections.querySelector(`[data-shop-section="${row.dataset.edRow}"]`);
  const nameOf = row => row.children[1].textContent;

  function syncOrder() {
    slide([...shopSections.children], () => shopSections.append(...rows().map(sectionFor)));
  }

  // Moves the neighbour, not the row itself, so the row keeps its focus and pointer.
  function move(row, step) {
    const neighbour = step < 0 ? row.previousElementSibling : row.nextElementSibling;
    if (!neighbour) return false;
    slide(rows(), () => (step < 0 ? row.after(neighbour) : row.before(neighbour)), row);
    syncOrder();
    return true;
  }
  function reveal(row) {
    const scroller = shopSections.parentElement;
    const section = sectionFor(row);
    if (!section.hidden) scroller.scrollTo({ top: section.offsetTop - 12, behavior: toolMotion.matches ? 'smooth' : 'auto' });
  }
  function highlight(row) {
    shopSections.querySelectorAll('.is-selected').forEach(section => section.classList.remove('is-selected'));
    if (row) sectionFor(row).classList.add('is-selected');
  }

  startOrder.forEach((row) => {
    const handle = row.querySelector('.ed-handle');
    const eye = row.querySelector('.ed-eye');
    let dragging = false;

    handle.addEventListener('pointerdown', (event) => {
      if (event.button) return;
      dragging = true;
      handle.setPointerCapture(event.pointerId);
      row.classList.add('is-dragging');
      highlight(row);
    });
    handle.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const y = event.clientY - list.getBoundingClientRect().top;
      const next = row.nextElementSibling;
      const previous = row.previousElementSibling;
      if (next && y >= next.offsetTop - list.offsetTop + next.offsetHeight / 2) move(row, 1);
      else if (previous && y <= previous.offsetTop - list.offsetTop + previous.offsetHeight / 2) move(row, -1);
    });
    function drop() {
      if (!dragging) return;
      dragging = false;
      row.classList.remove('is-dragging');
      status.textContent = `${nameOf(row)} is now section ${rows().indexOf(row) + 1} of ${rows().length}.`;
      reveal(row);
    }
    handle.addEventListener('pointerup', drop);
    handle.addEventListener('pointercancel', drop);
    handle.addEventListener('keydown', (event) => {
      const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
      if (!step) return;
      event.preventDefault();
      if (move(row, step)) status.textContent = `${nameOf(row)} is now section ${rows().indexOf(row) + 1} of ${rows().length}.`;
      reveal(row);
    });
    row.addEventListener('pointerenter', () => highlight(row));
    row.addEventListener('pointerleave', () => { if (!dragging) highlight(); });
    row.addEventListener('focusin', () => highlight(row));
    row.addEventListener('focusout', () => highlight());
    eye.addEventListener('click', () => {
      const show = eye.getAttribute('aria-pressed') !== 'true';
      eye.setAttribute('aria-pressed', show);
      sectionFor(row).hidden = !show;
    });
  });

  function applySettings() {
    const color = editor.querySelector('[name="ed-color"]:checked').value;
    const [r, g, b] = [1, 3, 5].map(at => parseInt(color.slice(at, at + 2), 16));
    shop.style.setProperty('--shop-button', color);
    shop.style.setProperty('--shop-button-text', (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#1d1d1b' : '#fff');
    editor.querySelector('[data-shop-headline]').textContent = headline.value.trim() || 'Your headline';
    editor.querySelector('[data-shop-sticky]').hidden = !sticky.checked;
    editor.querySelector('[data-shop-bundle]').hidden = !bundle.checked;
  }
  function setDevice(device) {
    editor.classList.toggle('is-phone', device === 'phone');
    devices.forEach(button => button.setAttribute('aria-pressed', button.dataset.edDevice === device));
  }

  editor.addEventListener('input', applySettings);
  bundle.addEventListener('change', () => { if (bundle.checked) reveal(list.querySelector('[data-ed-row="products"]')); });
  devices.forEach(button => button.addEventListener('click', () => setDevice(button.dataset.edDevice)));
  editor.querySelector('[data-shop-add]').addEventListener('click', () => {
    cart.textContent = Number(cart.textContent) + 1;
    status.textContent = `Demo cart: ${cart.textContent}`;
  });
  editor.querySelector('[data-ed-reset]').addEventListener('click', () => {
    list.append(...startOrder);
    syncOrder();
    startOrder.forEach((row) => { row.querySelector('.ed-eye').setAttribute('aria-pressed', 'true'); sectionFor(row).hidden = false; });
    headline.value = headline.defaultValue;
    editor.querySelector('[name="ed-color"]').checked = true;
    sticky.checked = bundle.checked = false;
    cart.textContent = '0';
    setDevice('desktop');
    applySettings();
    shopSections.parentElement.scrollTo({ top: 0 });
    status.textContent = 'Demo store reset.';
  });
  applySettings();
}

document.querySelectorAll('[data-theme-editor]').forEach(setUpEditor);
