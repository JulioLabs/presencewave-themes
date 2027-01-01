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

// Deck builder prices, installed. Change these to your own.
const MATERIALS = [
  { id: 'pt', name: 'Pressure-treated', perSqFt: [30, 40], board: '#b8976a', note: 'Stain it every two years or so.' },
  { id: 'cedar', name: 'Cedar', perSqFt: [45, 58], board: '#c97a4a', note: 'Seal it every year to keep the color.' },
  { id: 'composite', name: 'Composite', perSqFt: [58, 75], board: '#8a8177', note: 'No staining. Rinse it in spring.' }
];
const RAILINGS = [
  { name: 'None', perFt: 0 }, { name: 'Wood', perFt: 45 }, { name: 'Black metal', perFt: 80 }, { name: 'Cable', perFt: 110 }
];
const EXTRAS = [
  { id: 'lights', name: 'Step and post lights', price: 1400 },
  { id: 'bench', name: 'Built-in bench', price: 1800 },
  { id: 'skirt', name: 'Skirting', price: 1200 }
];
const STAIRS_EACH = 1300;
const LIMITS = { width: [8, 32], depth: [6, 24], stairs: [0, 3] };
const state = { width: 16, depth: 12, stairs: 1, material: 1, railing: 1, extras: new Set() };

const planEl = document.querySelector('[data-plan]');
const money = n => '$' + (Math.round(n / 100) * 100).toLocaleString('en-US');

// Railing runs along the two sides and the front, minus the stair openings (4 ft each)
const railFeet = () => state.railing === 0 ? 0 : Math.max(0, state.width + state.depth * 2 - state.stairs * 4);
const price = () => {
  const area = state.width * state.depth;
  const m = MATERIALS[state.material];
  const fixed = railFeet() * RAILINGS[state.railing].perFt + state.stairs * STAIRS_EACH + [...state.extras].reduce((t, id) => t + EXTRAS.find(e => e.id === id).price, 0);
  return [area * m.perSqFt[0] + fixed, area * m.perSqFt[1] + fixed];
};

// A top-down plan: the house along the top, the deck below it, drawn to scale
const drawPlan = () => {
  const scale = Math.min(300 / state.width, 150 / state.depth);
  const w = state.width * scale, d = state.depth * scale, x = (340 - w) / 2, y = 44;
  const m = MATERIALS[state.material];
  let boards = '';
  for (let i = x + 6; i < x + w; i += 8) boards += `<path d="M${i} ${y} v${d}" stroke="rgba(0,0,0,.18)" stroke-width="1"/>`;
  let stairs = '';
  for (let s = 0; s < state.stairs; s++) {
    const sx = x + (w / (state.stairs + 1)) * (s + 1) - 12;
    stairs += `<rect x="${sx}" y="${y + d}" width="24" height="18" fill="${m.board}" stroke="#f5ecdf" stroke-width="1.5"/><path d="M${sx} ${y + d + 6}h24M${sx} ${y + d + 12}h24" stroke="#f5ecdf" stroke-width="1"/>`;
  }
  const rail = state.railing ? `<path d="M${x} ${y} V${y + d} H${x + w} V${y}" stroke="#f2c36b" stroke-width="3" fill="none" stroke-dasharray="${state.railing === 3 ? '2 4' : '0'}"/>` : '';
  return `<svg viewBox="0 0 340 230" role="img" aria-label="Plan of a ${state.width} by ${state.depth} foot deck">
    <rect x="20" y="14" width="300" height="30" fill="#6b5645"/><text x="170" y="34" text-anchor="middle" font-size="12" fill="#f5ecdf" font-family="Rubik, sans-serif">HOUSE</text>
    <rect x="${x}" y="${y}" width="${w}" height="${d}" fill="${m.board}"/>${boards}${rail}${stairs}
    <text x="${x + w / 2}" y="${y + d + 36}" text-anchor="middle" font-size="13" fill="#f5ecdf" font-family="Rubik, sans-serif">${state.width} ft</text>
    <text x="${x - 8}" y="${y + d / 2}" text-anchor="end" font-size="13" fill="#f5ecdf" font-family="Rubik, sans-serif">${state.depth} ft</text>
  </svg>`;
};

const chips = (el, items, isOn, key) => {
  el.innerHTML = items.map((item, i) => `<button type="button" data-${key}="${item.id || i}" aria-pressed="${isOn(item, i)}">${item.name}</button>`).join('');
};

const render = () => {
  document.querySelector('[data-width]').innerHTML = `${state.width} ft<small>wide</small>`;
  document.querySelector('[data-depth]').innerHTML = `${state.depth} ft<small>deep</small>`;
  document.querySelector('[data-stairs]').innerHTML = `${state.stairs}<small>${state.stairs === 1 ? 'set of stairs' : 'sets of stairs'}</small>`;
  chips(document.querySelector('[data-material]'), MATERIALS, (m, i) => i === state.material, 'material');
  chips(document.querySelector('[data-railing]'), RAILINGS, (r, i) => i === state.railing, 'railing');
  chips(document.querySelector('[data-extras]'), EXTRAS, e => state.extras.has(e.id), 'extra');
  document.querySelector('[data-material-note]').textContent = MATERIALS[state.material].note;
  const [low, high] = price();
  const area = state.width * state.depth;
  planEl.innerHTML = `<p class="tag">Your deck</p>
    <h3>${state.width} × ${state.depth} ft ${MATERIALS[state.material].name.toLowerCase()} deck</h3>
    ${drawPlan()}
    <p class="price">${money(low)}–${money(high)}</p>
    <ul>
      <li><span>Deck area</span><strong>${area} sq ft</strong></li>
      <li><span>Deck boards (about)</span><strong>${Math.ceil(area / 5.5 * 1.1)} boards</strong></li>
      <li><span>Railing</span><strong>${railFeet() ? `${railFeet()} ft, ${RAILINGS[state.railing].name.toLowerCase()}` : 'None'}</strong></li>
      <li><span>Build time</span><strong>${area > 300 ? '2–3 weeks' : 'About 2 weeks'}</strong></li>
    </ul>
    <a class="button button-moss" href="#quote" data-use-deck>Get a quote for this deck</a>
    <small>A ballpark, not a quote. Height, footings on a slope and permits can change it.</small>`;
};

document.querySelector('.builder')?.addEventListener('click', event => {
  const step = event.target.closest('[data-step]');
  if (step) {
    const key = step.dataset.step, [min, max] = LIMITS[key];
    state[key] = Math.min(max, Math.max(min, state[key] + Number(step.dataset.by)));
  }
  const mat = event.target.closest('[data-material]');
  if (mat && mat.tagName === 'BUTTON') state.material = MATERIALS.findIndex(m => m.id === mat.dataset.material);
  const rail = event.target.closest('button[data-railing]');
  if (rail) state.railing = Number(rail.dataset.railing);
  const extra = event.target.closest('[data-extra]');
  if (extra) state.extras.has(extra.dataset.extra) ? state.extras.delete(extra.dataset.extra) : state.extras.add(extra.dataset.extra);
  if (event.target.closest('[data-use-deck]')) {
    const field = document.querySelector('[data-deck-field]');
    const extras = [...state.extras].map(id => EXTRAS.find(e => e.id === id).name.toLowerCase());
    if (field) field.value = `${state.width} × ${state.depth} ft, ${MATERIALS[state.material].name.toLowerCase()}, ${RAILINGS[state.railing].name.toLowerCase()} railing, ${state.stairs} set${state.stairs === 1 ? '' : 's'} of stairs${extras.length ? ', ' + extras.join(', ') : ''}`;
    return;
  }
  if (step || mat || rail || extra) render();
});
if (planEl) render();

// Forms: connect them to your email or CRM
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(form).get('name');
  form.querySelector('[data-contact-note]').textContent = `${name ? `Thanks, ${name}! ` : 'Thanks! '}${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
