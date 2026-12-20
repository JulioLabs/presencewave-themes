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

// Owner statement: change the plans to your own fees.
// "share" is the part of collected rent you charge; "lease" is what a new lease costs, as a share of one month or in dollars.
const PLANS = [
  { id: 'lease', label: 'Lease only', share: 0, leaseShare: 0.6, leaseFee: 0 },
  { id: 'manage', label: 'Manage', share: 0.08, leaseShare: 0, leaseFee: 400 },
  { id: 'plus', label: 'Manage plus', share: 0.1, leaseShare: 0, leaseFee: 0 }
];
const DEFAULT_PLAN = 'manage';

const calculator = document.querySelector('[data-calculator]');
if (calculator) {
  const money = value => `${value < 0 ? '-' : ''}$${Math.abs(Math.round(value)).toLocaleString('en-US')}`;
  calculator.querySelector('[data-plan-picks]').innerHTML = PLANS.map(plan =>
    `<label><input type="radio" name="plan" value="${plan.id}"${plan.id === DEFAULT_PLAN ? ' checked' : ''}>${plan.label}</label>`).join('');

  const render = () => {
    const data = new FormData(calculator);
    const value = name => Number(data.get(name));
    const plan = PLANS.find(item => item.id === data.get('plan'));
    const gross = value('rent') * 12;
    const empty = gross * value('empty') / 52;
    const collected = gross - empty;
    const fee = collected * plan.share + value('rent') * plan.leaseShare + plan.leaseFee;
    const net = collected - fee - value('repairs') - value('fixed');

    calculator.querySelector('[data-out="rent"]').textContent = money(value('rent'));
    calculator.querySelector('[data-out="empty"]').textContent = value('empty');
    calculator.querySelector('[data-out="repairs"]').textContent = money(value('repairs'));
    calculator.querySelector('[data-out="fixed"]').textContent = money(value('fixed'));
    const rows = [['Rent, 12 months', gross], [`Empty for ${value('empty')} ${value('empty') === 1 ? 'week' : 'weeks'}`, -empty], [`Our fee, ${plan.label.toLowerCase()}`, -fee], ['Repairs', -value('repairs')], ['Taxes and insurance', -value('fixed')]];
    document.querySelector('[data-statement]').innerHTML = rows.map(([label, amount]) =>
      `<tr><th scope="row">${label}</th><td${amount < 0 ? ' class="minus"' : ''}>${money(amount)}</td></tr>`).join('');
    document.querySelector('[data-net]').textContent = money(net);
    document.querySelector('[data-net-month]').textContent = money(net / 12);
    document.querySelector('[data-bar]').innerHTML = [Math.max(net, 0), fee, value('repairs'), empty, value('fixed')].map(part => `<i style="width:${Math.min(part / gross * 100, 100)}%"></i>`).join('');
    document.querySelector('[data-compare]').textContent = `One more empty week costs ${money(gross / 52)}. That is why we price to rent, not to wait.`;

    // Carry the numbers into the rent review form
    const summary = `${money(value('rent'))} a month, ${plan.label}, about ${money(net)} a year after costs.`;
    const carried = document.querySelector('[data-carried]');
    document.querySelector('[data-numbers]').value = summary;
    carried.hidden = false;
    carried.textContent = `We'll include your numbers: ${summary}`;
  };
  calculator.addEventListener('input', render);
  render();
}

// Forms: connect them to your email, CRM or property management software
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${new FormData(form).get('name')}! ${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
