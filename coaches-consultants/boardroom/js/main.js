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

// Prices: change these to your own. SESSION is the price of one session; DISCOUNT is taken off the
// monthly price for longer engagements; EXTRAS are one-off prices.
const SESSION = 650;
const DISCOUNT = { 3: 0, 6: 0.05, 12: 0.1 };
const EXTRAS = [
  { id: 'review', name: '360° feedback review', note: 'interviews with 8–10 colleagues', price: 2400 },
  { id: 'board', name: 'Board presentation prep', note: 'two working sessions', price: 1300 },
  { id: 'team', name: 'Leadership team day', note: 'a facilitated off-site', price: 4800 }
];

const money = value => `$${Math.round(value).toLocaleString('en-US')}`;
const builder = document.querySelector('[data-builder]');
const engagementField = document.querySelector('[data-engagement-field]');
if (builder) {
  builder.querySelector('[data-addons]').innerHTML = EXTRAS.map(extra => `<label class="addon">
    <input type="checkbox" name="extra" value="${extra.id}"><span><span class="addon-text">${extra.name}<small>${extra.note}</small></span></span><b>${money(extra.price)}</b></label>`).join('');

  const render = () => {
    const data = new FormData(builder);
    const sessions = Number(data.get('sessions'));
    const months = Number(data.get('months'));
    const chosen = EXTRAS.filter(extra => data.getAll('extra').includes(extra.id));
    const monthly = sessions * SESSION * (1 - DISCOUNT[months]);
    const extras = chosen.reduce((sum, extra) => sum + extra.price, 0);
    const total = monthly * months + extras;
    document.querySelector('[data-summary]').innerHTML = `<p class="eyebrow">Your engagement</p>
      <p class="summary-price">${money(monthly)}<small> a month</small></p>
      <dl>
        <div><dt>Sessions</dt><dd>${sessions * months} over ${months} months</dd></div>
        <div><dt>Extras</dt><dd>${chosen.length ? chosen.map(extra => extra.name).join(', ') : 'None'}</dd></div>
        <div><dt>Total</dt><dd>${money(total)}</dd></div>
      </dl>
      <a class="button full" href="#contact">Discuss this engagement</a>`;
    const summary = `${sessions} session${sessions === 1 ? '' : 's'} a month for ${months} months${chosen.length ? ` + ${chosen.map(extra => extra.name).join(', ')}` : ''}: ${money(total)}`;
    if (engagementField) engagementField.value = summary;
  };
  builder.addEventListener('change', render);
  render();
}

// Forms: connect them to your email or CRM
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[data-contact-note]').textContent = `Thank you, ${new FormData(form).get('name')}. ${form.dataset.contactForm}`;
  const engagement = engagementField?.value;
  form.reset();
  if (engagementField) engagementField.value = engagement;
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
