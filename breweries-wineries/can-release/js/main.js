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

// The drop: change these to your own beers. "limit" is four-packs per person.
const DROP = [
  { id: 'fuzz', name: 'Fuzz Pedal', style: 'Hazy double IPA', abv: 8.4, price: 22, limit: 2, color: '#ffe14d' },
  { id: 'feedback', name: 'Feedback Loop', style: 'Raspberry sour', abv: 6.0, price: 19, limit: 2, color: '#ff4f8b' },
  { id: 'reverb', name: 'Reverb', style: 'Dry-hopped cider', abv: 6.5, price: 17, limit: 3, color: '#7af0c8' }
];
const WINDOWS = ['Saturday 11am–1pm', 'Saturday 1pm–4pm', 'Saturday 4pm–8pm', 'Sunday 12pm–6pm'];
const RELEASE_DAY = 6;   // Saturday
const RELEASE_HOUR = 11; // 11am

const money = value => `$${value.toLocaleString('en-US')}`;
const packs = Object.fromEntries(DROP.map(beer => [beer.id, 0]));

// Countdown to the next release
const nextRelease = () => {
  const date = new Date();
  date.setHours(RELEASE_HOUR, 0, 0, 0);
  const days = (RELEASE_DAY - date.getDay() + 7) % 7;
  date.setDate(date.getDate() + days);
  if (date <= new Date()) date.setDate(date.getDate() + 7);
  return date;
};
const release = nextRelease();
const label = document.querySelector('[data-countdown-label]');
if (label) label.textContent = `until the drop, ${release.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${RELEASE_HOUR}am`;
const tick = () => {
  const left = Math.max(0, release - new Date());
  const parts = { days: Math.floor(left / 864e5), hours: Math.floor(left / 36e5) % 24, minutes: Math.floor(left / 6e4) % 60, seconds: Math.floor(left / 1e3) % 60 };
  Object.entries(parts).forEach(([key, value]) => { const el = document.querySelector(`[data-cd="${key}"]`); if (el) el.textContent = String(value).padStart(2, '0'); });
};
tick();
setInterval(tick, 1000);

// Pre-order
const preorder = document.querySelector('[data-preorder]');
const renderCart = () => {
  const lines = DROP.filter(beer => packs[beer.id]);
  const total = lines.reduce((sum, beer) => sum + packs[beer.id] * beer.price, 0);
  const pickup = preorder.querySelector('select').value;
  document.querySelector('[data-cart]').innerHTML = `<p class="cart-tag">Your order</p>
    ${lines.length ? `<ul class="cart-lines">${lines.map(beer => `<li><span>${packs[beer.id]} × ${beer.name}</span><span>${money(packs[beer.id] * beer.price)}</span></li>`).join('')}</ul>` : '<p class="cart-empty">Nothing yet. Add a four-pack or two.</p>'}
    <p class="cart-total"><span>Total at pickup</span><strong>${money(total)}</strong></p>
    <p class="cart-window">Pickup: ${pickup}</p>
    <a class="button" href="#preorder" ${lines.length ? '' : 'aria-disabled="true"'}>Reserve these</a>`;
  const summary = document.querySelector('[data-order-summary]');
  if (summary) summary.value = lines.length ? `${lines.map(beer => `${packs[beer.id]} × ${beer.name}`).join(', ')}. Pickup ${pickup}. ${money(total)} at pickup.` : '';
};
if (preorder) {
  preorder.innerHTML = DROP.map(beer => `<article class="can" style="--can: ${beer.color}">
    <div><h3>${beer.name}</h3><p>${beer.style} · ${beer.abv.toFixed(1)}% · ${money(beer.price)} a four-pack</p><p class="can-limit">Limit ${beer.limit} per person</p></div>
    <div class="stepper" role="group" aria-label="Four-packs of ${beer.name}">
      <button type="button" data-step="-1" data-beer="${beer.id}" aria-label="One fewer">−</button>
      <output data-count="${beer.id}">0</output>
      <button type="button" data-step="1" data-beer="${beer.id}" aria-label="One more">+</button>
    </div>
  </article>`).join('') + `<label class="window">Pickup window<select name="window">${WINDOWS.map(w => `<option>${w}</option>`).join('')}</select></label>`;
  preorder.addEventListener('click', event => {
    const button = event.target.closest('[data-step]');
    if (!button) return;
    const beer = DROP.find(b => b.id === button.dataset.beer);
    packs[beer.id] = Math.min(beer.limit, Math.max(0, packs[beer.id] + Number(button.dataset.step)));
    preorder.querySelector(`[data-count="${beer.id}"]`).textContent = packs[beer.id];
    renderCart();
  });
  preorder.addEventListener('change', renderCart);
  renderCart();
}

// Forms: connect them to your email or order tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(form).get('name');
  form.querySelector('[data-contact-note]').textContent = `Nice one, ${name}! ${form.dataset.contactForm}`;
  form.reset();
  renderCart();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
