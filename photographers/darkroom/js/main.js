// Mobile navigation
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.primary-nav');
menuToggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', open);
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}));

// Portfolio filter: each <li> has data-kind matching a filter button's data-filter
const items = [...document.querySelectorAll('[data-portfolio] li')];
const filters = [...document.querySelectorAll('[data-filter]')];
filters.forEach(button => button.addEventListener('click', () => {
  const kind = button.dataset.filter;
  filters.forEach(other => {
    other.classList.toggle('is-active', other === button);
    other.setAttribute('aria-pressed', other === button);
  });
  items.forEach(item => { item.hidden = kind !== 'all' && item.dataset.kind !== kind; });
}));

// Lightbox: opens the clicked tile, arrow keys or buttons step through the visible ones, Esc closes
const lightbox = document.querySelector('[data-lightbox]');
const frame = document.querySelector('[data-lightbox-scene]');
const caption = document.querySelector('[data-lightbox-caption]');
let current = 0;
const visibleTiles = () => items.filter(item => !item.hidden).map(item => item.querySelector('.tile'));

function show(index) {
  const tiles = visibleTiles();
  current = (index + tiles.length) % tiles.length;
  const tile = tiles[current];
  frame.className = 'lightbox-frame scene ' + tile.dataset.scene;
  caption.textContent = `${tile.dataset.title} · ${current + 1} of ${tiles.length}`;
}

items.forEach(item => item.querySelector('.tile').addEventListener('click', event => {
  show(visibleTiles().indexOf(event.currentTarget));
  lightbox.showModal();
}));
document.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => show(current - 1));
document.querySelector('[data-lightbox-next]')?.addEventListener('click', () => show(current + 1));
document.querySelector('[data-lightbox-close]')?.addEventListener('click', () => lightbox.close());
lightbox?.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
lightbox?.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') show(current - 1);
  if (event.key === 'ArrowRight') show(current + 1);
});

// Inquiry form: connect it to your email or CRM
document.querySelector('[data-inquire-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const names = new FormData(event.target).get('names');
  document.querySelector('[data-inquire-note]').textContent = `Thank you, ${names}. I'll reply within two days.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
