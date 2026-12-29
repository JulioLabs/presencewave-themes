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
    gate.querySelector('[data-age-note]').textContent = 'Sorry, you need to be 21 or older to visit. Come back on your 21st birthday.';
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

// The tap list: change these to your own beers. "group" is the style filter; "abv" the strength.
const BEERS = [
  { id: 'hazy', name: 'Hazy Pines', style: 'Hazy IPA', group: 'hoppy', abv: 6.5, pint: 8, notes: 'Soft, juicy, mango and pine', year: true },
  { id: 'foundry', name: 'Foundry Lager', style: 'Helles lager', group: 'crisp', abv: 4.8, pint: 6, notes: 'Clean, bready, easy', year: true },
  { id: 'trail', name: 'Trail Pale', style: 'Pale ale', group: 'hoppy', abv: 5.4, pint: 7, notes: 'Citrus, a little bitter, very drinkable', year: true },
  { id: 'kolsch', name: 'Riverbank Kölsch', style: 'Kölsch', group: 'crisp', abv: 4.6, pint: 6, notes: 'Light, crisp, a hint of pear', year: true },
  { id: 'berry', name: 'Bramble Sour', style: 'Fruited sour', group: 'sour', abv: 5.2, pint: 8, notes: 'Blackberry, tart, pink', year: false },
  { id: 'gose', name: 'Salt Line Gose', style: 'Gose', group: 'sour', abv: 4.4, pint: 7, notes: 'Lime, sea salt, coriander', year: false },
  { id: 'porter', name: 'Night Shift Porter', style: 'Porter', group: 'dark', abv: 5.8, pint: 7, notes: 'Chocolate, coffee, smooth', year: true },
  { id: 'stout', name: 'Ember Stout', style: 'Imperial stout', group: 'dark', abv: 9.5, pint: 9, notes: 'Roast, vanilla, a big beer', year: false },
  { id: 'dipa', name: 'Double Pines', style: 'Double IPA', group: 'hoppy', abv: 8.2, pint: 9, notes: 'Dank, resinous, strong', year: false },
  { id: 'wheat', name: 'Porch Wheat', style: 'Wheat beer', group: 'crisp', abv: 5.0, pint: 6, notes: 'Banana, clove, cloudy', year: true }
];
const TASTER = 3; // price of one 5 oz taster in a flight
const FLIGHT_SIZE = 4;

const strength = abv => (abv < 5 ? 'light' : abv <= 7 ? 'mid' : 'strong');
const flight = [];
const filters = { style: 'all', strength: 'all' };

const beerRow = beer => {
  const chosen = flight.includes(beer.id);
  return `<article class="tap">
    <div><h3>${beer.name}</h3><p class="tap-meta">${beer.style} · ${beer.abv.toFixed(1)}%</p><p class="tap-notes">${beer.notes}</p></div>
    <div class="tap-side"><p class="tap-price">$${beer.pint}</p>
      <button class="button button-small ${chosen ? '' : 'button-outline'}" type="button" data-add="${beer.id}" aria-pressed="${chosen}">${chosen ? 'In your flight' : 'Add to flight'}</button></div>
  </article>`;
};

const renderTaps = () => {
  const list = document.querySelector('[data-tap-list]');
  if (!list) return;
  const shown = BEERS.filter(beer => (filters.style === 'all' || beer.group === filters.style) && (filters.strength === 'all' || strength(beer.abv) === filters.strength));
  list.innerHTML = shown.length ? shown.map(beerRow).join('') : '<p class="empty">Nothing on tap matches. Try another style or strength.</p>';
  const slots = Array.from({ length: FLIGHT_SIZE }, (_, i) => BEERS.find(beer => beer.id === flight[i]));
  document.querySelector('[data-flight]').innerHTML = `<p class="flight-tag">Your flight</p>
    <h3>${flight.length === FLIGHT_SIZE ? 'Ready to order' : `Pick ${FLIGHT_SIZE - flight.length} more`}</h3>
    <ol class="flight-slots">${slots.map(beer => `<li class="${beer ? 'full' : ''}">${beer ? `${beer.name} <small>${beer.abv.toFixed(1)}%</small>` : 'Empty glass'}</li>`).join('')}</ol>
    <p class="flight-price">$${flight.length * TASTER} <small>${flight.length} × 5 oz tasters</small></p>
    <p class="flight-note">Show this at the bar, or tell us the names. Flights are poured to order.</p>
    <button class="button button-outline-light" type="button" data-clear ${flight.length ? '' : 'disabled'}>Start again</button>`;
};

document.querySelectorAll('[data-filter]').forEach(group => group.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  group.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
  filters[group.dataset.filter] = button.dataset.value;
  renderTaps();
}));

document.addEventListener('click', event => {
  const add = event.target.closest('[data-add]');
  if (add) {
    const index = flight.indexOf(add.dataset.add);
    if (index >= 0) flight.splice(index, 1);
    else if (flight.length < FLIGHT_SIZE) flight.push(add.dataset.add);
    renderTaps();
  }
  if (event.target.closest('[data-clear]')) { flight.length = 0; renderTaps(); }
});
renderTaps();

// The full beer list on beers.html
const beerList = document.querySelector('[data-beer-list]');
if (beerList) beerList.innerHTML = BEERS.map(beer => `<article class="beer">
  <p class="tap-meta">${beer.year ? 'Year-round' : 'Seasonal'} · ${beer.style}</p>
  <h3>${beer.name}</h3><p>${beer.notes}.</p>
  <p class="beer-facts"><span>${beer.abv.toFixed(1)}% ABV</span><span>$${beer.pint} a ${beer.abv > 7 ? '10 oz pour' : 'pint'}</span></p>
</article>`).join('');

// Forms: connect them to your email or booking tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(form).get('name');
  form.querySelector('[data-contact-note]').textContent = `${name ? `Thanks, ${name}! ` : 'Thanks! '}${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
