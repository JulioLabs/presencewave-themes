// Mobile navigation
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.primary-nav');
menuToggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', open);
});

// Coverage builder: change these to your own starting prices
const HOURS = { 4: 2600, 6: 3700, 8: 4800, 10: 5900 };
const ADDONS = {
  second: { label: 'Second photographer', price: 900 },
  engagement: { label: 'Engagement session', price: 650 },
  album: { label: 'Linen heirloom album', price: 1200 },
  rehearsal: { label: 'Rehearsal dinner', price: 700 }
};
const money = value => '$' + value.toLocaleString('en-US');

const builder = document.querySelector('[data-builder]');
function update() {
  const data = new FormData(builder);
  const hours = data.get('hours');
  const lines = [[`${hours} hours of coverage`, HOURS[hours]]];
  Object.entries(ADDONS).forEach(([key, addon]) => { if (data.get(key)) lines.push([addon.label, addon.price]); });
  const total = lines.reduce((sum, [, price]) => sum + price, 0);
  document.querySelector('[data-summary-list]').innerHTML = lines.map(([label, price]) => `<li><span>${label}</span><span>${money(price)}</span></li>`).join('');
  document.querySelector('[data-summary-total]').textContent = money(total);
  const params = new URLSearchParams({ collection: lines.map(([label]) => label).join(', '), estimate: money(total) });
  document.querySelector('[data-summary-send]').href = 'contact.html?' + params;
}
if (builder) {
  builder.addEventListener('change', update);
  update();
}

// Contact page: show the collection carried over from the builder
const params = new URLSearchParams(location.search);
const note = document.querySelector('[data-collection-note]');
if (note && params.get('collection')) {
  note.hidden = false;
  note.textContent = `Your collection: ${params.get('collection')}. Starting estimate ${params.get('estimate')}.`;
  const message = document.querySelector('[data-contact-message]');
  if (message) message.value = `We're interested in: ${params.get('collection')} (starting estimate ${params.get('estimate')}).\n\n`;
}

// Inquiry form: connect it to your email or CRM
document.querySelector('[data-contact-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const names = new FormData(event.target).get('names');
  document.querySelector('[data-contact-note]').textContent = `Thank you, ${names}. We'll write back within two days.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
