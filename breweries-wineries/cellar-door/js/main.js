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

// Tastings: change these to your own. "price" is per guest.
const TASTINGS = [
  { id: 'classic', name: 'Estate flight', price: 25, length: '60 min', about: 'Five wines from this year’s releases' },
  { id: 'reserve', name: 'Reserve flight', price: 40, length: '75 min', about: 'Five reserve and library wines, with a cheese plate' },
  { id: 'cellar', name: 'Cellar tour and tasting', price: 65, length: '2 hours', about: 'The vines, the barrel room and tastes from the barrel' }
];
const OPEN_DAYS = [4, 5, 6, 0]; // Thursday to Sunday
const DAYS_AHEAD = 8;            // how many open days to offer
const WAIVE_BOTTLES = 2;         // bottles per guest that waive the fee

const money = value => `$${value.toLocaleString('en-US')}`;
const openDays = () => {
  const days = [];
  const date = new Date();
  date.setDate(date.getDate() + 1);
  while (days.length < DAYS_AHEAD) {
    if (OPEN_DAYS.includes(date.getDay())) days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
};

const builder = document.querySelector('[data-builder]');
if (builder) {
  builder.querySelector('[data-days]').innerHTML = openDays().map((day, i) => {
    const label = day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    return `<label class="choice"><input type="radio" name="day" value="${label}" ${i === 0 ? 'checked' : ''}>${label}</label>`;
  }).join('');
  builder.querySelector('[data-tastings]').innerHTML = TASTINGS.map((t, i) => `<label class="tasting">
    <input type="radio" name="tasting" value="${t.id}" ${i === 0 ? 'checked' : ''}>
    <span class="tasting-name">${t.name}</span><span class="tasting-price">${money(t.price)} <small>a guest</small></span>
    <span class="tasting-about">${t.about} · ${t.length}</span>
  </label>`).join('');

  const render = () => {
    const choice = Object.fromEntries(new FormData(builder));
    const tasting = TASTINGS.find(t => t.id === choice.tasting);
    const guests = Number(choice.guests);
    const text = `${tasting.name}, ${choice.day} at ${choice.time}, ${guests} ${guests === 1 ? 'guest' : 'guests'}`;
    document.querySelector('[data-summary]').innerHTML = `<p class="summary-tag">Your tasting</p>
      <h3>${tasting.name}</h3>
      <dl class="summary-facts">
        <div><dt>When</dt><dd>${choice.day}, ${choice.time}</dd></div>
        <div><dt>Guests</dt><dd>${guests}</dd></div>
        <div><dt>Per guest</dt><dd>${money(tasting.price)}</dd></div>
        <div><dt>Total</dt><dd>${money(tasting.price * guests)}</dd></div>
      </dl>
      <p>Waived when your table buys ${WAIVE_BOTTLES * guests} bottles. Pay at the tasting room.</p>
      <a class="button button-gold" href="#request">Request this tasting</a>`;
    const summary = document.querySelector('[data-tasting-summary]');
    if (summary) summary.value = text;
  };
  builder.addEventListener('change', render);
  render();
}

// Wines: change these to your own
const WINES = [
  { name: 'Sauvignon Blanc', color: 'white', vintage: 2025, price: 26, notes: 'Grapefruit, cut grass, bright and dry' },
  { name: 'Hillside Chardonnay', color: 'white', vintage: 2024, price: 34, notes: 'Pear, a little oak, creamy finish' },
  { name: 'Dry Riesling', color: 'white', vintage: 2025, price: 24, notes: 'Lime, apricot, crisp' },
  { name: 'Lawn Party Rosé', color: 'rose', vintage: 2025, price: 22, notes: 'Strawberry, watermelon, very pale' },
  { name: 'Estate Pinot Noir', color: 'red', vintage: 2023, price: 42, notes: 'Cherry, forest floor, silky' },
  { name: 'Larkfield Red', color: 'red', vintage: 2023, price: 28, notes: 'A blend of five reds, plummy and easy' },
  { name: 'Syrah', color: 'red', vintage: 2022, price: 38, notes: 'Blackberry, black pepper, smoky' },
  { name: 'Reserve Cabernet', color: 'red', vintage: 2021, price: 68, notes: 'Cassis, cedar, built to age' },
  { name: 'Brut Sparkling', color: 'sparkling', vintage: 2022, price: 36, notes: 'Green apple, brioche, fine bubbles' }
];
const COLORS = { white: 'White', rose: 'Rosé', red: 'Red', sparkling: 'Sparkling' };
const wineList = document.querySelector('[data-wine-list]');
const renderWines = color => {
  wineList.innerHTML = WINES.filter(w => color === 'all' || w.color === color).map(w => `<article class="wine wine-${w.color}">
    <p class="wine-meta">${COLORS[w.color]} · ${w.vintage}</p><h3>${w.name}</h3><p>${w.notes}.</p>
    <p class="wine-price">${money(w.price)} <small>a bottle</small></p>
  </article>`).join('');
};
if (wineList) {
  renderWines('all');
  document.querySelector('[data-wine-filter]').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    event.currentTarget.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
    renderWines(button.dataset.value);
  });
}

// Forms: connect them to your email or reservation tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(form).get('name');
  form.querySelector('[data-contact-note]').textContent = `Thank you, ${name}. ${form.dataset.contactForm}`;
  const keep = form.querySelector('[data-tasting-summary]')?.value;
  form.reset();
  if (keep) form.querySelector('[data-tasting-summary]').value = keep;
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
