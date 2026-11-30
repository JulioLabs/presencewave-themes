// Mobile navigation
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.primary-nav');
menuToggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', open);
});

// Planning estimate: replace with your own fees.
// Base fee per level, plus a fee per guest above the included guests, plus extras.
const LEVELS = {
  signature: { name: 'Signature', base: 14000, included: 100, perGuest: 40 },
  atelier: { name: 'Atelier', base: 24000, included: 100, perGuest: 60 },
  voyage: { name: 'Voyage', base: 38000, included: 80, perGuest: 90 },
};
const EXTRAS = { welcome: 2500, brunch: 1800, stationery: 3200, guests: 2200 };
const SPREAD = 0.08; // the range shown either side of the estimate

const money = value => '$' + (Math.round(value / 500) * 500).toLocaleString('en-US');
const form = document.querySelector('[data-estimate-form]');
function updateEstimate() {
  const data = new FormData(form);
  const guests = Number(data.get('guests'));
  const level = LEVELS[data.get('level')];
  const extras = data.getAll('extra').reduce((sum, key) => sum + EXTRAS[key], 0);
  const fee = level.base + Math.max(guests - level.included, 0) * level.perGuest + extras;
  form.querySelector('[data-guests-out]').textContent = guests + ' guests';
  form.querySelector('[data-estimate-range]').textContent = `${money(fee * (1 - SPREAD))} – ${money(fee * (1 + SPREAD))}`;
  const params = new URLSearchParams({ guests, level: data.get('level'), estimate: `${money(fee * (1 - SPREAD))} – ${money(fee * (1 + SPREAD))}` });
  form.querySelector('[data-estimate-link]').href = 'contact.html?' + params;
}
form?.addEventListener('input', updateEstimate);
if (form) updateEstimate();

// Contact page: carry the estimate over
const params = new URLSearchParams(location.search);
if (params.get('estimate')) {
  const note = document.querySelector('[data-estimate-note]');
  if (note) {
    note.hidden = false;
    note.textContent = `Your estimate: ${params.get('estimate')} for ${params.get('guests')} guests (${LEVELS[params.get('level')]?.name || 'planning'}).`;
  }
  const guests = document.querySelector('[data-contact-guests]');
  if (guests) guests.value = params.get('guests');
  const level = document.querySelector('[data-contact-level]');
  if (level && LEVELS[params.get('level')]) level.value = params.get('level');
}

// Contact form: connect it to your email or CRM
document.querySelector('[data-contact-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(event.target).get('name');
  document.querySelector('[data-contact-note]').textContent = `Thank you, ${name}. A founding planner will be in touch within one business day.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
