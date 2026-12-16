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

// Service area: change these to your own zones, ZIP codes, fees and the weekdays you work each zone.
// days: 0 = Sunday … 6 = Saturday. "full" lists dates (YYYY-MM-DD) that are already booked.
const ZONES = [
  { name: 'In town', zips: ['62701', '62702', '62703', '62704'], fee: 0, days: [1, 2, 3, 4, 5, 6] },
  { name: 'North side', zips: ['62707', '62711', '62712'], fee: 15, days: [2, 4, 6] },
  { name: 'Out of town', zips: ['62629', '62670', '62677'], fee: 30, days: [3, 5] }
];
const FULL = [];
const DAYS_AHEAD = 7;

const result = document.querySelector('[data-area-result]');
const bookZip = document.querySelector('[data-book-zip]');
const bookDay = document.querySelector('[data-book-day]');
const iso = date => date.toISOString().slice(0, 10);

const showZip = zip => {
  if (!result) return;
  const zone = ZONES.find(item => item.zips.includes(zip));
  result.classList.remove('in', 'out');
  if (!zone) {
    result.classList.add('out');
    result.innerHTML = `<p class="area-title">Not yet in ${zip}</p><p class="area-text">We don't cover that ZIP code yet. Send us a note and we'll tell you when we do; for groups of three or more cars, we'll often make the trip.</p>`;
    return;
  }
  result.classList.add('in');
  const days = [];
  for (let offset = 1; offset <= DAYS_AHEAD; offset++) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    if (zone.days.includes(date.getDay())) days.push(date);
  }
  result.innerHTML = `
    <p class="area-title">Yes, we come to ${zip}!</p>
    <p class="area-text">${zone.name} · ${zone.fee ? `$${zone.fee} travel fee` : 'No travel fee'}. Pick a day:</p>
    <div class="day-chips">${days.map(date => {
      const full = FULL.includes(iso(date));
      const label = date.toLocaleDateString('en-US', { weekday: 'short' });
      const sub = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return `<label class="day"><input type="radio" name="day" value="${label} ${sub}"${full ? ' disabled' : ''}><span>${label}<small>${full ? 'Full' : sub}</small></span></label>`;
    }).join('')}</div>`;
  if (bookZip) bookZip.value = zip;
  result.querySelectorAll('.day input').forEach(input => input.addEventListener('change', () => {
    if (bookDay) bookDay.value = input.value;
  }));
};

document.querySelectorAll('[data-zip-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const zip = String(new FormData(form).get('zip')).trim();
  showZip(zip);
  document.querySelectorAll('[data-zip-form] input').forEach(input => { input.value = zip; });
  document.getElementById('area')?.scrollIntoView({ behavior: 'smooth' });
}));

// Forms: connect them to your email, CRM or booking software
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${data.get('name')}! We'll text you a time window for ${data.get('day')}.`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
