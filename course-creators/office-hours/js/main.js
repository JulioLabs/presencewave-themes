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

// Package builder: your session prices and discounts. "discount" is a fraction (0.05 = 5% off).
const OPTIONS = {
  length: [
    { label: '30 min', note: 'quick check-in', price: 40 },
    { label: '45 min', note: 'most popular', price: 55 },
    { label: '60 min', note: 'deep work', price: 70 }
  ],
  frequency: [
    { label: '4', note: 'once a week', sessions: 4, discount: 0 },
    { label: '8', note: 'twice a week', sessions: 8, discount: 0.05 },
    { label: '12', note: 'three a week', sessions: 12, discount: 0.08 }
  ],
  months: [
    { label: '1 month', note: 'try it', months: 1, discount: 0 },
    { label: '3 months', note: 'a semester', months: 3, discount: 0.05 },
    { label: '6 months', note: 'the school year', months: 6, discount: 0.1 }
  ]
};
const DEFAULTS = { length: 1, frequency: 0, months: 1 };
const money = value => `$${Math.round(value).toLocaleString()}`;

const builder = document.querySelector('[data-builder]');
if (builder) {
  const state = { ...DEFAULTS };
  Object.entries(OPTIONS).forEach(([key, options]) => {
    builder.querySelector(`[data-option="${key}"]`).innerHTML = options.map((option, index) => `
      <label class="option"><input type="radio" name="${key}" value="${index}"${index === state[key] ? ' checked' : ''}>
        <strong>${option.label}</strong><span>${option.note}</span></label>`).join('');
  });

  const describe = () => {
    const length = OPTIONS.length[state.length];
    const frequency = OPTIONS.frequency[state.frequency];
    const months = OPTIONS.months[state.months];
    const discount = frequency.discount + months.discount;
    const perSession = length.price * (1 - discount);
    const monthly = perSession * frequency.sessions;
    const total = monthly * months.months;
    const full = length.price * frequency.sessions * months.months;
    const name = `${frequency.sessions} × ${length.label} a month for ${months.label}`;
    return { name, perSession, monthly, total, discount, saving: full - total };
  };

  const render = () => {
    const plan = describe();
    builder.querySelector('[data-summary-name]').textContent = plan.name;
    builder.querySelector('[data-monthly]').textContent = money(plan.monthly);
    builder.querySelector('[data-per-session]').textContent = money(plan.perSession);
    builder.querySelector('[data-discount]').textContent = plan.discount ? `${Math.round(plan.discount * 100)}% off` : 'none';
    builder.querySelector('[data-total]').textContent = money(plan.total);
    builder.querySelector('[data-saving]').textContent = plan.saving ? `You save ${money(plan.saving)} compared with single sessions.` : 'Tip: a 3-month package saves 5%.';
  };

  builder.addEventListener('change', event => {
    if (event.target.name in state) state[event.target.name] = Number(event.target.value);
    render();
  });
  builder.querySelector('[data-choose]').addEventListener('click', () => {
    const plan = describe();
    document.querySelectorAll('[data-package-field]').forEach(field => { field.value = `${plan.name} (${money(plan.monthly)}/month)`; });
  });
  render();
  document.querySelectorAll('[data-package-field]').forEach(field => { field.value = `${describe().name} (${money(describe().monthly)}/month)`; });
}

// Request forms: connect them to your email, CRM or booking tool
document.querySelectorAll('[data-request-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  form.querySelector('[data-request-note]').textContent = `Thanks, ${data.get('name')}! I'll reply within a day with times for a quick call.`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
