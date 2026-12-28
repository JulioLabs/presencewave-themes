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

// Prices: change these to your own
const TUITION = { early: 2900, regular: 3300 };
const ROOM = { none: 450, shared: 1200, private: 1900 };  // "none" is meals only, for commuters
const DEPOSIT = 500;
const TRAININGS_IN_MONTHS = [3, 9];  // trainings start this many months from now

const money = value => `$${Math.round(value).toLocaleString('en-US')}`;
const plan = document.querySelector('[data-plan]');
if (plan) {
  const render = () => {
    const data = new FormData(plan);
    const total = TUITION[data.get('tuition')] + ROOM[data.get('room')];
    const payments = Number(data.get('payments'));
    const each = (total - DEPOSIT) / payments;
    document.querySelector('[data-plan-result]').innerHTML = `<h3>Your plan</h3>
      <dl>
        <div><dt>Tuition</dt><dd>${money(TUITION[data.get('tuition')])}</dd></div>
        <div><dt>${data.get('room') === 'none' ? 'Meals' : 'Room and meals'}</dt><dd>${money(ROOM[data.get('room')])}</dd></div>
        <div><dt>Total</dt><dd>${money(total)}</dd></div>
        <div><dt>Deposit, to hold your place</dt><dd>${money(DEPOSIT)}</dd></div>
        <div class="big"><dt>${payments === 1 ? 'Then one payment of' : `Then ${payments} payments of`}</dt><dd>${money(each)}</dd></div>
      </dl>
      <a class="button" href="#apply">Apply with this plan</a>
      <p class="fine-print">Prices are examples. No interest or fees on payment plans.</p>`;
  };
  plan.addEventListener('change', render);
  render();
}

const trainingSelect = document.querySelector('[data-training-select]');
if (trainingSelect) trainingSelect.innerHTML = TRAININGS_IN_MONTHS.map(months => {
  const start = new Date(); start.setDate(1); start.setMonth(start.getMonth() + months);
  return `<option>${start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</option>`;
}).join('');

// Forms: connect them to your email, CRM or booking tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${new FormData(form).get('name')}! ${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
