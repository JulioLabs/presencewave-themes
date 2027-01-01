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

// Gallery: change these to your own rooms. "tile" is one of the swatch classes in styles.css.
const WORK = [
  { room: 'Kitchen', style: 'Warm modern', title: 'Green and walnut kitchen', place: 'Five Points', tile: 'zellige', note: 'Zellige to the ceiling, a walnut island and unlacquered brass.' },
  { room: 'Bath', style: 'Classic', title: 'Marble primary bath', place: 'Oakwood', tile: 'marble', note: 'Curbless shower, heated marble floor and a double vanity.' },
  { room: 'Kitchen', style: 'Old world', title: 'Plaster hood kitchen', place: 'Cary', tile: 'terracotta', note: 'Terracotta floor, a plaster range hood and open oak shelves.' },
  { room: 'Bath', style: 'Soft coastal', title: 'Sage guest bath', place: 'North Hills', tile: 'sage', note: 'Handmade sage tile, a white oak vanity and a round mirror.' },
  { room: 'Kitchen', style: 'Classic', title: 'Herringbone family kitchen', place: 'Hayes Barton', tile: 'herringbone', note: 'Herringbone floor, shaker cabinets and a pantry wall.' },
  { room: 'Bath', style: 'Warm modern', title: 'Dark powder room', place: 'Downtown', tile: 'brass', note: 'Charcoal slab, a brass vessel sink and moody lighting.' }
];
const galleryEl = document.querySelector('[data-gallery]');
const filters = { room: 'all', style: 'all' };
const renderGallery = () => {
  const shown = WORK.filter(w => (filters.room === 'all' || w.room === filters.room) && (filters.style === 'all' || w.style === filters.style));
  galleryEl.innerHTML = shown.length ? shown.map(w => `<article class="work"><span class="tile ${w.tile}"></span>
    <h3>${w.title}</h3><p class="tags">${w.room} · ${w.style} · ${w.place}</p><p>${w.note}</p></article>`).join('')
    : '<p>No rooms in that mix yet. Try another style.</p>';
};
document.querySelectorAll('[data-filter]').forEach(group => group.addEventListener('click', event => {
  const b = event.target.closest('button');
  if (!b) return;
  group.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  filters[group.dataset.filter] = b.dataset.value;
  renderGallery();
}));
if (galleryEl) renderGallery();

// Visit planner: what the designer prepares for each choice. Change these to your own.
const CHOICES = {
  room: [
    { name: 'Kitchen', length: 90, bring: ['A rough sketch or measurements of the room', 'Photos of the room from each corner'] },
    { name: 'Bathroom', length: 60, bring: ['Measurements of the room and the window', 'Photos, including the shower or tub'] },
    { name: 'Both', length: 120, bring: ['Measurements of both rooms', 'Photos of both rooms'] }
  ],
  style: [
    { name: 'Warm modern', samples: 'zellige, walnut and brass' },
    { name: 'Classic', samples: 'marble, shaker doors and nickel' },
    { name: 'Old world', samples: 'terracotta, plaster and oak' },
    { name: 'Soft coastal', samples: 'sage tile, white oak and linen' },
    { name: 'Not sure yet', samples: 'a bit of everything' }
  ],
  budget: [
    { name: 'Under $30k', designer: 'a studio designer' },
    { name: '$30k–$75k', designer: 'a senior designer' },
    { name: '$75k+', designer: 'our lead designer' },
    { name: 'Not sure', designer: 'a senior designer' }
  ]
};
const HOURS = ['10:00am', '1:00pm', '3:30pm'];
const visitEl = document.querySelector('[data-visit]');
if (visitEl) {
  const state = { room: 0, style: 0, budget: 1, slot: null };
  // The next six open visits: Tuesday to Saturday, skipping Sunday and Monday
  const slots = [];
  const day = new Date(); day.setHours(0, 0, 0, 0);
  while (slots.length < 6) {
    day.setDate(day.getDate() + 1);
    if (day.getDay() === 0 || day.getDay() === 1) continue;
    slots.push({ date: new Date(day), time: HOURS[slots.length % HOURS.length] });
  }
  const label = s => `${s.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}, ${s.time}`;
  const render = () => {
    Object.keys(CHOICES).forEach(key => {
      document.querySelector(`[data-pick="${key}"]`).innerHTML = CHOICES[key].map((c, i) => `<button type="button" data-key="${key}" data-i="${i}" aria-pressed="${i === state[key]}">${c.name}</button>`).join('');
    });
    document.querySelector('[data-slots]').innerHTML = slots.map((s, i) => `<button type="button" data-slot="${i}" aria-pressed="${i === state.slot}">${s.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}<small>${s.time}</small></button>`).join('');
    const room = CHOICES.room[state.room], style = CHOICES.style[state.style], budget = CHOICES.budget[state.budget];
    const slot = state.slot === null ? null : slots[state.slot];
    visitEl.innerHTML = `<p class="eyebrow">Your visit</p>
      <h3>${room.name}, ${style.name.toLowerCase()}</h3>
      <dl>
        <div><dt>When</dt><dd>${slot ? label(slot) : 'Pick a time'}</dd></div>
        <div><dt>How long</dt><dd>${room.length} minutes</dd></div>
        <div><dt>With</dt><dd>${budget.designer}</dd></div>
        <div><dt>On the table</dt><dd>${style.samples}</dd></div>
      </dl>
      <h4>Bring along</h4>
      <ul>${room.bring.map(b => `<li>${b}</li>`).join('')}<li>Photos of rooms you love</li></ul>
      <a class="button button-brass" href="#reserve" data-use-visit>Reserve this visit</a>`;
  };
  document.querySelector('.planner').addEventListener('click', event => {
    const b = event.target.closest('[data-key]');
    if (b) { state[b.dataset.key] = Number(b.dataset.i); render(); return; }
    const s = event.target.closest('[data-slot]');
    if (s) { state.slot = Number(s.dataset.slot); render(); return; }
    if (event.target.closest('[data-use-visit]')) {
      const field = document.querySelector('[data-visit-field]');
      const slot = state.slot === null ? 'any open time' : label(slots[state.slot]);
      if (field) field.value = `${CHOICES.room[state.room].name}, ${CHOICES.style[state.style].name.toLowerCase()}, ${CHOICES.budget[state.budget].name} · ${slot}`;
    }
  });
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
