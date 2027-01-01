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

const money = n => '$' + Math.round(n).toLocaleString('en-US');

// Projects: change these to your own. Shown on the home page (first three) and on projects.html.
const PROJECTS = [
  { room: 'Kitchen', title: 'Open kitchen with an island', town: 'Cedar Falls', weeks: 8, price: '$68,000–$74,000', note: 'Wall removed, island with seating for four, quartz counters.', color: '#2f6fb0' },
  { room: 'Bathroom', title: 'Walk-in shower and double vanity', town: 'Waterloo', weeks: 5, price: '$31,000–$35,000', note: 'Tub swapped for a curbless shower, heated tile floor.', color: '#1f3a5a' },
  { room: 'Basement', title: 'Family room and guest suite', town: 'Hudson', weeks: 10, price: '$58,000–$64,000', note: 'Egress window, bedroom, full bath and a media wall.', color: '#c98a1a' },
  { room: 'Addition', title: 'Primary suite over the garage', town: 'Cedar Falls', weeks: 18, price: '$140,000–$155,000', note: 'Bedroom, closet and bath, matched to the 1960s roofline.', color: '#3c5a7a' },
  { room: 'Kitchen', title: 'Galley kitchen, brighter', town: 'Evansdale', weeks: 6, price: '$41,000–$46,000', note: 'New cabinets to the ceiling, a bigger window and LED lighting.', color: '#4a83bd' },
  { room: 'Bathroom', title: 'Hall bath for the kids', town: 'Cedar Falls', weeks: 4, price: '$19,000–$22,000', note: 'Tub and tile surround, a vanity with drawers, easy-clean finishes.', color: '#5b7790' }
];

const projectGrids = document.querySelectorAll('[data-projects]');
let projectFilter = 'all';
const renderProjects = () => projectGrids.forEach(grid => {
  const limit = Number(grid.dataset.limit) || PROJECTS.length;
  const shown = PROJECTS.filter(p => projectFilter === 'all' || p.room === projectFilter).slice(0, limit);
  grid.innerHTML = shown.map(p => `<article class="project">
      <div class="project-art" style="background: linear-gradient(rgba(255,255,255,.14) 1px, transparent 1px) 0 0/22px 22px, linear-gradient(90deg, rgba(255,255,255,.14) 1px, transparent 1px) 0 0/22px 22px, ${p.color};"><span>${p.room}</span></div>
      <div class="project-body"><h3>${p.title}</h3><p>${p.note}</p>
        <ul class="facts"><li>${p.town}</li><li>${p.weeks} weeks</li><li>${p.price}</li></ul></div>
    </article>`).join('');
});
document.querySelector('[data-project-filter]')?.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  event.currentTarget.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
  projectFilter = button.dataset.value;
  renderProjects();
});
renderProjects();

// Estimator: cost per square foot for each finish level, the size range and typical weeks. Change these to your own prices.
const ROOMS = [
  { id: 'kitchen', name: 'Kitchen', perSqFt: [180, 280, 420], min: 60, max: 400, start: 180, weeks: [6, 8, 10], hint: 'A typical kitchen is 120–250 sq ft.' },
  { id: 'bath', name: 'Bathroom', perSqFt: [260, 380, 560], min: 30, max: 160, start: 60, weeks: [3, 4, 6], hint: 'A hall bath is about 40–60 sq ft, a primary bath 80–140.' },
  { id: 'basement', name: 'Basement', perSqFt: [45, 70, 110], min: 300, max: 1600, start: 800, weeks: [6, 9, 12], hint: 'Measure only the part you want finished.' },
  { id: 'addition', name: 'Addition', perSqFt: [230, 330, 460], min: 150, max: 800, start: 350, weeks: [12, 16, 20], hint: 'A bedroom with a bath is about 300–450 sq ft.' }
];
const FINISHES = [
  { name: 'Essential', note: 'Good stock cabinets, laminate or basic quartz, standard fixtures.' },
  { name: 'Mid-range', note: 'Semi-custom cabinets, quartz, tile to the ceiling in wet areas.' },
  { name: 'Premium', note: 'Custom cabinetry, stone, designer fixtures and lighting.' }
];

const result = document.querySelector('[data-result]');
if (result) {
  const state = { room: ROOMS[0], finish: 1, size: ROOMS[0].start };
  const size = document.querySelector('[data-size]');
  const sizeOut = document.querySelector('[data-size-out]');
  const roomRow = document.querySelector('[data-room-choice]');
  const finishRow = document.querySelector('[data-finish-choice]');
  const buttons = (row, items, active, attr) => {
    row.innerHTML = items.map((item, i) => `<button type="button" data-${attr}="${i}" aria-pressed="${i === active}">${item.name}</button>`).join('');
  };
  const round = n => Math.round(n / 500) * 500;
  const render = () => {
    const room = state.room;
    const cost = room.perSqFt[state.finish] * state.size;
    const low = round(cost * 0.9), high = round(cost * 1.15);
    const weeks = room.weeks[state.finish];
    buttons(roomRow, ROOMS, ROOMS.indexOf(room), 'room');
    buttons(finishRow, FINISHES, state.finish, 'finish');
    sizeOut.textContent = `${state.size.toLocaleString('en-US')} sq ft`;
    document.querySelector('[data-size-hint]').textContent = room.hint;
    document.querySelector('[data-finish-note]').textContent = FINISHES[state.finish].note;
    result.innerHTML = `<p class="tag">Your ballpark</p>
      <h3>${room.name}, ${FINISHES[state.finish].name.toLowerCase()}</h3>
      <p class="price">${money(low)}–${money(high)}</p>
      <dl>
        <div><dt>Size</dt><dd>${state.size.toLocaleString('en-US')} sq ft</dd></div>
        <div><dt>Typical build time</dt><dd>${weeks - 1}–${weeks + 1} weeks</dd></div>
        <div><dt>Design and permits first</dt><dd>3–5 weeks</dd></div>
      </dl>
      <a class="button button-amber" href="#visit" data-use-estimate>Book a site visit with this</a>
      <small>A ballpark from similar projects, not a quote. Old wiring, plumbing moves or structural changes can add to it.</small>`;
  };
  const setRoom = room => {
    state.room = room;
    size.min = room.min; size.max = room.max; size.step = room.max > 500 ? 50 : 10;
    state.size = room.start; size.value = room.start;
  };
  roomRow.addEventListener('click', event => { const b = event.target.closest('[data-room]'); if (b) { setRoom(ROOMS[b.dataset.room]); render(); } });
  finishRow.addEventListener('click', event => { const b = event.target.closest('[data-finish]'); if (b) { state.finish = Number(b.dataset.finish); render(); } });
  size.addEventListener('input', () => { state.size = Number(size.value); render(); });
  result.addEventListener('click', event => {
    if (!event.target.closest('[data-use-estimate]')) return;
    const field = document.querySelector('[data-estimate-field]');
    const cost = state.room.perSqFt[state.finish] * state.size;
    if (field) field.value = `${state.room.name}, ${state.size} sq ft, ${FINISHES[state.finish].name.toLowerCase()} (ballpark ${money(round(cost * 0.9))}–${money(round(cost * 1.15))})`;
  });
  setRoom(ROOMS[0]);
  render();
}

// Forms: connect them to your email or CRM
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(form).get('name');
  form.querySelector('[data-contact-note]').textContent = `${name ? `Thanks, ${name}! ` : 'Thanks! '}${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
