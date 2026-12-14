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

// Week planner: days a week + pickup time + children → monthly price with the sibling discount.
// Set your own rates here.
const RATES = {
  perDay: 19,                                  // pickup by 5:00 pm
  latePickup: { '17:00': 0, '17:30': 3, '18:00': 6 },  // extra per day
  weeksPerMonth: 4.33,
  siblingDiscount: 0.15                        // off each child after the first
};
const money = value => `$${Math.round(value).toLocaleString('en-US')}`;

const planner = document.querySelector('[data-planner]');
if (planner) {
  const out = document.querySelector('[data-planner-result]');
  const render = () => {
    const days = [...planner.querySelectorAll('[name="day"]:checked')].map(input => input.value);
    const pickup = planner.querySelector('[name="pickup"]').value;
    const kids = Number(planner.querySelector('[name="kids"]').value);
    const perChild = days.length * (RATES.perDay + RATES.latePickup[pickup]) * RATES.weeksPerMonth;
    const full = perChild * kids;
    const discount = perChild * (kids - 1) * RATES.siblingDiscount;
    out.querySelector('[data-total]').textContent = money(full - discount);
    out.querySelector('[data-days]').textContent = days.length ? days.join(', ') : 'No days picked';
    out.querySelector('[data-per-child]').textContent = money(perChild);
    out.querySelector('[data-discount]').textContent = discount ? `−${money(discount)}` : '—';
    const link = out.querySelector('[data-hold]');
    link.dataset.summary = `${days.join(', ') || 'Days to choose'}, pickup by ${planner.querySelector('[name="pickup"]').selectedOptions[0].text}, ${kids} child${kids > 1 ? 'ren' : ''}`;
  };
  planner.addEventListener('change', render);
  out.querySelector('[data-hold]').addEventListener('click', event => {
    const field = document.querySelector('#join-plan');
    if (field) field.value = event.currentTarget.dataset.summary;
  });
  render();
}

// Join form: connect it to your email or enrollment tool
document.querySelector('[data-join-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('[data-join-note]').textContent = `Thanks, ${data.get('name')}! We'll call within one school day to save your spot.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
