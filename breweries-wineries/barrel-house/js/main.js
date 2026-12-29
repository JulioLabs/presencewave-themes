// Age check: asks once, then remembers the answer in this browser
const gate = document.querySelector('[data-age-gate]');
const AGE_KEY = 'age-ok';
let ageOk = false;
try { ageOk = localStorage.getItem(AGE_KEY) === 'yes'; } catch (error) { /* private mode: ask every visit */ }
if (gate && !ageOk) {
  gate.hidden = false;
  document.body.classList.add('gated');
  gate.querySelector('[data-age-yes]').focus();
  gate.querySelector('[data-age-yes]').addEventListener('click', () => {
    try { localStorage.setItem(AGE_KEY, 'yes'); } catch (error) { /* ignore */ }
    gate.hidden = true;
    document.body.classList.remove('gated');
  });
  gate.querySelector('[data-age-no]').addEventListener('click', () => {
    gate.querySelector('[data-age-note]').textContent = 'Sorry, you need to be 21 or older to visit. We hope to see you then.';
  });
}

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

// Rooms and food: change these to your own. "fee" is per party; "perGuest" per guest.
const ROOMS = [
  { id: 'loft', name: 'The Loft', fits: 30, fee: 150, about: 'Up the stairs, own bar, up to 30' },
  { id: 'barrel', name: 'Barrel Room', fits: 60, fee: 300, about: 'Among the barrels, long tables, up to 60' },
  { id: 'whole', name: 'The whole pub', fits: 150, fee: 1200, about: 'Every room and the patio, up to 150' }
];
const FOODS = [
  { id: 'snacks', name: 'Bar snacks', perGuest: 14, about: 'Pretzels, wings and flatbreads to share' },
  { id: 'oven', name: 'Wood-oven feast', perGuest: 28, about: 'Pizzas, salads and sides, passed and on tables' },
  { id: 'family', name: 'Family-style dinner', perGuest: 42, about: 'Three courses at long tables' }
];
const DRINKS_PER_GUEST = [12, 20]; // a low and a high guess for two drinks
const EXTRA_HOUR = 0.15;            // each hour over two adds 15% to the room fee
const DEPOSIT = 0.25;               // share of the low estimate that holds the date

const money = value => `$${Math.round(value).toLocaleString('en-US')}`;
const estimator = document.querySelector('[data-estimator]');
if (estimator) {
  const option = (type, item, i, price) => `<label class="option"><input type="radio" name="${type}" value="${item.id}" ${i === 1 ? 'checked' : ''}>
    <span class="option-name">${item.name}</span><span class="option-price">${price}</span><span class="option-about">${item.about}</span></label>`;
  estimator.querySelector('[data-rooms]').innerHTML = ROOMS.map((r, i) => option('room', r, i, `${money(r.fee)} room`)).join('');
  estimator.querySelector('[data-foods]').innerHTML = FOODS.map((f, i) => option('food', f, i, `${money(f.perGuest)} a guest`)).join('');

  const render = () => {
    const choice = Object.fromEntries(new FormData(estimator));
    const guests = Math.min(150, Math.max(10, Number(choice.guests) || 10));
    let room = ROOMS.find(r => r.id === choice.room);
    const tooBig = guests > room.fits;
    if (tooBig) room = ROOMS.find(r => r.fits >= guests);
    const food = FOODS.find(f => f.id === choice.food);
    const hours = Number(choice.hours);
    const roomFee = room.fee * (1 + EXTRA_HOUR * (hours - 2));
    const low = roomFee + guests * (food.perGuest + DRINKS_PER_GUEST[0]);
    const high = roomFee + guests * (food.perGuest + DRINKS_PER_GUEST[1]);
    document.querySelector('[data-estimate]').innerHTML = `<p class="estimate-tag">Your estimate</p>
      <p class="estimate-range">${money(low)}–${money(high)}</p>
      <dl class="estimate-facts">
        <div><dt>Room</dt><dd>${room.name}${tooBig ? ' <small>(fits your group)</small>' : ''}</dd></div>
        <div><dt>Food</dt><dd>${food.name}</dd></div>
        <div><dt>Guests</dt><dd>${guests}</dd></div>
        <div><dt>Hours</dt><dd>${hours}</dd></div>
      </dl>
      <p class="estimate-deposit">${money(low * DEPOSIT)} deposit holds the date</p>
      <a class="button" href="#events">Send this to us</a>`;
    const summary = document.querySelector('[data-estimate-summary]');
    if (summary) summary.value = `${room.name}, ${food.name}, ${guests} guests, ${hours} hours: ${money(low)}–${money(high)}`;
  };
  estimator.addEventListener('input', render);
  render();
}

// Forms: connect them to your email or events tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(form).get('name');
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${name}! ${form.dataset.contactForm}`;
  const keep = form.querySelector('[data-estimate-summary]')?.value;
  form.reset();
  if (keep) form.querySelector('[data-estimate-summary]').value = keep;
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
