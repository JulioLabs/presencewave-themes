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

// Estimator prices: change these to your own. BASE is the low end of each kind of help for a business
// under 10 people (a monthly price for "retainer"); SIZE multiplies it; the high end is SPREAD times the low end.
const BASE = { audit: 2400, project: 4500, retainer: 1400 };
const SIZE = { small: 1, mid: 1.6, large: 2.4 };
const SPREAD = 1.35;
const TIMELINE = {
  audit: { small: '2 weeks', mid: '3 weeks', large: '4 weeks' },
  project: { small: '4–6 weeks', mid: '6–8 weeks', large: '8–12 weeks' },
  retainer: { small: 'Month to month', mid: 'Month to month', large: 'Month to month' }
};
const AREA = {
  ops: { name: 'Operations', get: ['A map of how work moves today', 'The five changes that save the most time', 'Written processes for the team'] },
  finance: { name: 'Finance', get: ['A 13-week cash forecast', 'Margin by product or service', 'A one-page monthly report'] },
  growth: { name: 'Growth', get: ['Your most profitable customers and offers', 'A 90-day marketing and sales plan', 'Simple tracking for what works'] },
  people: { name: 'People', get: ['Clear roles and who decides what', 'A 12-month hiring plan', 'Support for your first managers'] }
};
const KIND = { audit: 'Review', project: 'Project', retainer: 'Monthly advisor' };

const round = value => Math.round(value / 100) * 100;
const money = value => `$${round(value).toLocaleString('en-US')}`;
const estimator = document.querySelector('[data-estimator]');
const estimateField = document.querySelector('[data-estimate-field]');
if (estimator) {
  const render = () => {
    const { size, area, kind } = Object.fromEntries(new FormData(estimator));
    const low = BASE[kind] * SIZE[size];
    const range = `${money(low)} – ${money(low * SPREAD)}`;
    const per = kind === 'retainer' ? ' a month' : '';
    const label = `${AREA[area].name} ${KIND[kind].toLowerCase()}`;
    document.querySelector('[data-estimate]').innerHTML = `<p class="estimate-label">${AREA[area].name} · ${KIND[kind]}</p>
      <p class="estimate-range">${range}<small class="estimate-per">${per}</small></p>
      <dl><div><dt>Timeline</dt><dd>${TIMELINE[kind][size]}</dd></div><div><dt>Check-ins</dt><dd>${kind === 'retainer' ? 'Monthly review' : 'Weekly'}</dd></div></dl>
      <h3>What you get</h3>
      <ul>${AREA[area].get.map(item => `<li>${item}</li>`).join('')}</ul>
      <a class="button" href="#contact" data-use-estimate>Talk to us about this</a>`;
    estimator.dataset.summary = `${label}, ${range}${per}, ${TIMELINE[kind][size]}`;
  };
  estimator.addEventListener('change', render);
  render();
}

// "Talk to us about this" copies the estimate into the form
document.addEventListener('click', event => {
  if (event.target.closest('[data-use-estimate]') && estimateField) estimateField.value = estimator.dataset.summary;
});

// Forms: connect them to your email or CRM
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${new FormData(form).get('name')}! ${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
