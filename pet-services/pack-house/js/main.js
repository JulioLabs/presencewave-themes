// Mobile navigation
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.primary-nav');
menuToggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', open);
});

// Stay calculator: replace the suites and prices with your own.
const SUITES = [
  { id: 'standard', name: 'Standard run', note: 'Raised bed, 6 × 8 ft', price: 52 },
  { id: 'deluxe', name: 'Deluxe suite', note: 'Real bed, TV, 8 × 10 ft', price: 68 }
];
const PLAY = 18;         // daycare play, per dog per day
const BATH = 30;         // bath before pick-up, per dog
const HOLIDAY = 10;      // holiday nights, per dog per night
const EXTRA_DOG = 0.75;  // second and third dog in the same suite pay 75%

const iso = date => date.toISOString().slice(0, 10);
const addDays = (date, days) => { const next = new Date(date); next.setUTCDate(next.getUTCDate() + days); return next; };
const money = value => '$' + Math.round(value).toLocaleString('en-US');

// Holiday nights: the night before and of Thanksgiving, December 24 to January 1, and July 3 and 4
function isHoliday(date) {
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  if ((month === 12 && day >= 24) || (month === 1 && day === 1) || (month === 7 && (day === 3 || day === 4))) return true;
  if (month === 11) {
    const first = new Date(Date.UTC(date.getUTCFullYear(), 10, 1)).getUTCDay();
    const thanksgiving = 1 + ((4 - first + 7) % 7) + 21;
    return day === thanksgiving || day === thanksgiving - 1;
  }
  return false;
}

const calc = document.querySelector('[data-calculator]');
if (calc) {
  const checkin = calc.querySelector('[data-checkin]');
  const checkout = calc.querySelector('[data-checkout]');
  const today = new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));
  checkin.min = iso(today);
  checkin.value = iso(addDays(today, 14));
  checkout.value = iso(addDays(today, 18));

  const suites = calc.querySelector('[data-suites]');
  SUITES.forEach((suite, index) => {
    const label = document.createElement('label');
    label.className = 'suite';
    label.innerHTML = `<input type="radio" name="suite" value="${suite.id}" ${index === 0 ? 'checked' : ''}>
      <strong>${suite.name}</strong><span>${suite.note} · $${suite.price}/night</span>`;
    suites.append(label);
  });

  function stay() {
    const start = new Date(checkin.value + 'T00:00:00Z');
    const end = new Date(checkout.value + 'T00:00:00Z');
    const nights = Math.max(0, Math.round((end - start) / 86400000));
    const dogs = Number(calc.querySelector('[data-dogs]').value);
    const suite = SUITES.find(item => item.id === calc.querySelector('input[name="suite"]:checked').value);
    const dogFactor = 1 + (dogs - 1) * EXTRA_DOG;
    let holidayNights = 0;
    for (let i = 0; i < nights; i++) if (isHoliday(addDays(start, i))) holidayNights++;
    const lines = [[`${suite.name}, ${nights} night${nights === 1 ? '' : 's'}`, suite.price * nights * dogFactor]];
    if (holidayNights) lines.push([`Holiday nights (${holidayNights})`, HOLIDAY * holidayNights * dogs]);
    if (calc.querySelector('[data-play]').checked && nights) lines.push([`Daycare play, ${nights} day${nights === 1 ? '' : 's'}`, PLAY * nights * dogs]);
    if (calc.querySelector('[data-bath]').checked && nights) lines.push(['Bath before pick-up', BATH * dogs]);
    const total = lines.reduce((sum, [, value]) => sum + value, 0);
    return { nights, dogs, suite, holidayNights, lines, total };
  }

  function render() {
    if (checkout.value <= checkin.value) checkout.value = iso(addDays(new Date(checkin.value + 'T00:00:00Z'), 1));
    checkout.min = iso(addDays(new Date(checkin.value + 'T00:00:00Z'), 1));
    const { dogs, holidayNights, lines, total } = stay();
    calc.querySelector('[data-breakdown]').innerHTML = `<dt>Dogs</dt><dd>${dogs}</dd>` +
      lines.map(([name, value]) => `<dt>${name}</dt><dd>${money(value)}</dd>`).join('');
    calc.querySelector('[data-total]').textContent = money(total);
    calc.querySelector('[data-holiday-note]').textContent = holidayNights ? 'Your dates include holiday nights. Book early: they fill up months ahead.' : '';
  }

  calc.addEventListener('input', render);
  calc.addEventListener('change', render);
  render();

  calc.querySelector('[data-request]').addEventListener('click', event => {
    event.preventDefault();
    const { nights, dogs, suite, total } = stay();
    const params = new URLSearchParams({ checkin: checkin.value, checkout: checkout.value, nights, dogs, suite: suite.name, estimate: Math.round(total) });
    location.href = 'contact.html?' + params;
  });
}

// Contact page: show the stay carried over from the calculator
const nice = value => new Date(value + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const params = new URLSearchParams(location.search);
const stayBox = document.querySelector('[data-stay-box]');
if (stayBox && params.get('checkin')) {
  const summary = `${params.get('suite')}, ${nice(params.get('checkin'))} to ${nice(params.get('checkout'))} (${params.get('nights')} nights), ${params.get('dogs')} dog${params.get('dogs') === '1' ? '' : 's'}, estimate ${money(Number(params.get('estimate')))}`;
  stayBox.innerHTML = `<strong>Your stay:</strong> ${summary}`;
  stayBox.classList.add('show');
  document.querySelector('[data-stay-field]').value = summary;
  document.querySelector('[data-topic]').value = 'Boarding stay';
}

// Contact form: connect it to your email, CRM or booking software
document.querySelector('[data-contact-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('[data-contact-note]').textContent = `Thanks, ${data.get('name')}! We'll be in touch about ${data.get('dog')} within a few hours.`;
  event.target.reset();
  stayBox?.classList.remove('show');
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
