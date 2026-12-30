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

// What a gift pays for: change these to your own costs. "cost" is dollars per one "unit".
const IMPACT = [
  { cost: 12, one: 'bag of four books to keep', many: 'bags of four books to keep' },
  { cost: 20, one: 'hour of one-to-one tutoring', many: 'hours of one-to-one tutoring' },
  { cost: 150, one: 'week of summer reading camp', many: 'weeks of summer reading camp' }
];

const state = { amount: 50, often: 'once' };
const result = document.querySelector('[data-result]');
const money = n => `$${n.toLocaleString('en-US')}`;

const render = () => {
  if (!result) return;
  const yearly = state.often === 'monthly' ? state.amount * 12 : state.amount;
  const rows = IMPACT.map(item => {
    const count = Math.floor(yearly / item.cost);
    return count ? `<li><strong>${count}</strong><span>${count === 1 ? item.one : item.many}</span></li>` : '';
  }).join('');
  result.innerHTML = `<p class="eyebrow">Your gift</p>
    <p class="result-total">${money(state.amount)} <small>${state.often === 'monthly' ? `a month · ${money(yearly)} a year` : 'one time'}</small></p>
    <p>${state.often === 'monthly' ? 'Over a year, that pays for one of these:' : 'That pays for one of these:'}</p>
    <ul class="result-list">${rows || '<li><span>Every dollar helps buy books and train tutors.</span></li>'}</ul>
    <a class="button button-coral" href="#pledge" data-use-gift>Pledge ${money(state.amount)}${state.often === 'monthly' ? ' a month' : ''}</a>`;
};

const press = (group, button) => group.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
const amounts = document.querySelector('[data-amounts]');
const custom = document.querySelector('[data-custom]');
amounts?.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  press(amounts, button);
  custom.value = '';
  state.amount = Number(button.dataset.amount);
  render();
});
custom?.addEventListener('input', () => {
  const value = Math.round(Number(custom.value));
  if (value >= 1) { press(amounts, null); state.amount = value; render(); }
});
const often = document.querySelector('[data-often]');
often?.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  press(often, button);
  state.often = button.dataset.value;
  render();
});
document.addEventListener('click', event => {
  if (!event.target.closest('[data-use-gift]')) return;
  const field = document.querySelector('[data-gift-field]');
  if (field) field.value = `${money(state.amount)} ${state.often === 'monthly' ? 'every month' : 'one time'}`;
});
render();

// Forms: connect them to your email or donation tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(form).get('name');
  form.querySelector('[data-contact-note]').textContent = `${name ? `Thanks, ${name}! ` : 'Thanks! '}${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
