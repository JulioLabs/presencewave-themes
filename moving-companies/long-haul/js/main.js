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

// Long-distance planner. The first digit of a US ZIP code gives a region; "x" and "y" place it on a
// rough map in miles, so the planner can estimate the distance. Change the rates to your own.
const REGIONS = [
  { name: 'New England', x: 1950, y: 300 },
  { name: 'New York and Pennsylvania', x: 1750, y: 400 },
  { name: 'Mid-Atlantic and Carolinas', x: 1650, y: 750 },
  { name: 'Southeast', x: 1500, y: 1200 },
  { name: 'Ohio Valley and Michigan', x: 1350, y: 550 },
  { name: 'Upper Midwest', x: 1050, y: 350 },
  { name: 'Central Plains', x: 1100, y: 650 },
  { name: 'Texas and South Central', x: 950, y: 1100 },
  { name: 'Mountain West', x: 550, y: 700 },
  { name: 'West Coast', x: 150, y: 650 }
];
const BASE_PER_LB = 0.35;          // handling and loading, per pound
const PER_LB_MILE = 0.00045;       // per pound, per mile
const PEAK_MONTHS = [4, 5, 6, 7, 8]; // May to September (January is 0)
const PEAK_EXTRA = 0.15;
const PACKING_EXTRA = 0.25;
const WINDOWS = [[500, '2–4 days'], [1000, '3–7 days'], [2000, '5–10 days'], [Infinity, '7–14 days']];

const planner = document.querySelector('[data-planner]');
if (planner) {
  const dateInput = planner.querySelector('[data-date]');
  const nextMonth = new Date(); nextMonth.setMonth(nextMonth.getMonth() + 1);
  dateInput.value = nextMonth.toISOString().slice(0, 10);
  const region = zip => /^\d{5}$/.test(zip) ? REGIONS[Number(zip[0])] : null;
  const money = value => `$${(Math.round(value / 50) * 50).toLocaleString('en-US')}`;
  let summary = '';

  const render = () => {
    const data = new FormData(planner);
    const from = region(String(data.get('from')).trim());
    const to = region(String(data.get('to')).trim());
    const out = name => document.querySelector(`[data-${name}]`);
    if (!from || !to) {
      out('route').textContent = 'Enter two 5-digit ZIP codes';
      ['miles', 'price', 'window', 'weight'].forEach(name => { out(name).textContent = '—'; });
      out('season').textContent = '';
      return;
    }
    const miles = Math.max(150, Math.round(Math.hypot(from.x - to.x, from.y - to.y) * 1.2 / 10) * 10);
    const weight = Number(data.get('size'));
    const month = new Date(data.get('date') || Date.now()).getMonth();
    const peak = PEAK_MONTHS.includes(month);
    let cost = weight * (BASE_PER_LB + miles * PER_LB_MILE);
    if (peak) cost *= 1 + PEAK_EXTRA;
    if (data.get('packing')) cost *= 1 + PACKING_EXTRA;
    const window = WINDOWS.find(([limit]) => miles < limit)[1];
    out('route').textContent = from === to ? `Within the ${from.name} region` : `${from.name} → ${to.name}`;
    out('miles').textContent = `~${miles.toLocaleString('en-US')} mi`;
    out('price').textContent = `${money(cost * 0.88)}–${money(cost * 1.12)}`;
    out('window').textContent = window;
    out('weight').textContent = `${weight.toLocaleString('en-US')} lb`;
    out('season').textContent = peak
      ? 'Peak season: book 6–8 weeks ahead. Moving in October to April usually costs about 15% less.'
      : 'Off-peak date: more trucks are free, and prices are lower than in summer.';
    summary = `Plan: ${data.get('from')} to ${data.get('to')}, ~${miles} miles, ${weight} lb, ${data.get('date')}, estimate ${money(cost * 0.88)}–${money(cost * 1.12)}.`;
  };
  planner.addEventListener('input', render);
  render();

  document.querySelector('[data-use-plan]')?.addEventListener('click', () => {
    const data = new FormData(planner);
    const form = document.querySelector('.quote-form');
    form.querySelector('[name="fromZip"]').value = data.get('from');
    form.querySelector('[name="toZip"]').value = data.get('to');
    form.querySelector('[data-plan-notes]').value = summary;
  });
}

// Forms: connect them to your email, CRM or moving software
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${data.get('name')}! A move coordinator will call you today to book your video survey.`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
