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

// Opening hours and typical waits: change these to your own.
// HOURS: [open, close] in 24-hour time by day (0 = Sunday). WAITS: typical minutes by hour of the day.
const HOURS = { 0: [10, 16], 1: [7, 19], 2: [7, 19], 3: [7, 19], 4: [7, 19], 5: [7, 19], 6: [8, 18] };
const WAITS = { 7: 5, 8: 15, 9: 10, 10: 10, 11: 15, 12: 25, 13: 20, 14: 10, 15: 10, 16: 20, 17: 30, 18: 15 };

const showWait = () => {
  const now = new Date();
  const [open, close] = HOURS[now.getDay()];
  const hour = now.getHours();
  const waitEl = document.querySelector('[data-wait]');
  const openEl = document.querySelector('[data-open]');
  if (!waitEl || !openEl) return;
  const time = h => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
  if (hour >= open && hour < close) {
    waitEl.textContent = `~${WAITS[hour] ?? 10} min`;
    openEl.textContent = `Open until ${time(close)}`;
  } else {
    waitEl.textContent = 'Closed';
    openEl.textContent = `Opens at ${time(HOURS[(hour >= close ? now.getDay() + 1 : now.getDay()) % 7][0])}`;
  }
};
showWait();

// Next oil change: change the oil types and their intervals (miles and months) to your own advice.
const OILS = [
  { id: 'conventional', label: 'Conventional', miles: 3000, months: 3 },
  { id: 'blend', label: 'Synthetic blend', miles: 5000, months: 6 },
  { id: 'synthetic', label: 'Full synthetic', miles: 7500, months: 6 }
];
const SOON_MILES = 500;   // show "coming up" this many miles before it's due

const next = document.querySelector('[data-next]');
if (next) {
  next.querySelector('[data-oils]').innerHTML = OILS.map((oil, index) =>
    `<option value="${oil.id}"${index === 1 ? ' selected' : ''}>${oil.label}</option>`).join('');
  const lastDate = new Date();
  lastDate.setMonth(lastDate.getMonth() - 2);
  next.querySelector('[data-last-date]').value = lastDate.toISOString().slice(0, 10);
  const miles = value => Number(String(value).replace(/[^0-9]/g, '')) || 0;

  const render = () => {
    const data = new FormData(next);
    const oil = OILS.find(item => item.id === data.get('oil'));
    const now = miles(data.get('now'));
    const last = miles(data.get('last'));
    const dueMiles = last + oil.miles;
    const dueDate = new Date(data.get('date') || Date.now());
    dueDate.setMonth(dueDate.getMonth() + oil.months);
    const left = dueMiles - now;
    const daysLeft = Math.ceil((dueDate - new Date()) / 86400000);
    const used = Math.min(1, Math.max((now - last) / oil.miles, 1 - daysLeft / (oil.months * 30.4)));
    const status = document.querySelector('[data-status]');
    status.className = 'next-status';
    if (left <= 0 || daysLeft <= 0) {
      status.textContent = 'Due now';
      status.classList.add('due');
    } else if (left <= SOON_MILES || daysLeft <= 14) {
      status.textContent = 'Coming up';
    } else {
      status.textContent = 'You\'re good';
      status.classList.add('ok');
    }
    document.querySelector('[data-due-miles]').textContent = dueMiles.toLocaleString('en-US');
    document.querySelector('[data-due-date]').textContent = dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    document.querySelector('[data-meter]').style.width = `${Math.round(used * 100)}%`;
    document.querySelector('[data-left]').textContent = left <= 0
      ? `${Math.abs(left).toLocaleString('en-US')} miles overdue`
      : daysLeft <= 0
        ? `Overdue by date (${Math.abs(daysLeft)} days)`
        : `${left.toLocaleString('en-US')} miles or ${daysLeft} days left`;
  };
  next.addEventListener('input', render);
  render();
}

// Forms: connect them to your email, CRM or shop software
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${data.get('name')}! Your spot is saved for 15 minutes from ${data.get('time')}.`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
