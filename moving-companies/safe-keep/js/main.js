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

// Units: change the sizes, what fits and the monthly prices to your own.
// "area" is in square feet; "price" is standard, "climate" is climate-controlled.
const UNITS = [
  { size: '5 × 5', area: 25, fits: 'Boxes, a bike and seasonal things', price: 49, climate: 65 },
  { size: '5 × 10', area: 50, fits: 'A studio or a single room', price: 79, climate: 99 },
  { size: '10 × 10', area: 100, fits: 'About a 1-bedroom home', price: 119, climate: 149 },
  { size: '10 × 15', area: 150, fits: 'About a 2-bedroom home', price: 159, climate: 199 },
  { size: '10 × 20', area: 200, fits: 'About a 3-bedroom home', price: 199, climate: 249 },
  { size: '10 × 30', area: 300, fits: 'A 4-bedroom home or more', price: 279, climate: 339 }
];
const PICKUP_FROM = 299;   // move-and-store pickup, starting price

const money = value => `$${value}`;

// Units and prices grid, and the reserve form's options
const grid = document.querySelector('[data-unit-grid]');
if (grid) grid.innerHTML = UNITS.map(unit => `<article class="unit-tile"><h3>${unit.size}</h3><p>${unit.fits}</p><strong>${money(unit.price)}</strong> / month · ${money(unit.climate)} climate-controlled</article>`).join('');
const unitSelect = document.querySelector('[data-unit-select]');
if (unitSelect) unitSelect.insertAdjacentHTML('beforeend', UNITS.map(unit => `<option>${unit.size}</option>`).join(''));

// Storage size finder
const finder = document.querySelector('[data-finder]');
if (finder) {
  let chosen = UNITS[2];
  const render = () => {
    const data = new FormData(finder);
    const index = Math.min(UNITS.length - 1, Number(data.get('rooms')) + (data.getAll('extra').length >= 2 ? 1 : 0));
    chosen = UNITS[index];
    const climate = Boolean(data.get('climate'));
    document.querySelector('[data-unit]').textContent = chosen.size;
    document.querySelector('[data-fits]').textContent = chosen.fits;
    document.querySelector('[data-price]').textContent = money(climate ? chosen.climate : chosen.price);
    document.querySelector('[data-extra]').textContent = data.get('pickup') ? `Pickup and delivery from ${money(PICKUP_FROM)}. First month free.` : 'Drive-up access on the ground floor.';
    const cells = Math.round(chosen.area / 25);
    const visual = document.querySelector('[data-visual]');
    visual.style.gridTemplateColumns = 'repeat(6, minmax(0, 1fr))';
    visual.innerHTML = Array.from({ length: 12 }, (_, i) => `<span class="${i < cells ? 'on' : ''}"></span>`).join('');
  };
  finder.addEventListener('change', render);
  render();

  document.querySelector('[data-use-unit]')?.addEventListener('click', () => {
    if (unitSelect) unitSelect.value = chosen.size;
    const pickup = document.querySelector('[data-pickup-check]');
    if (pickup) pickup.checked = Boolean(new FormData(finder).get('pickup'));
  });
}

// Forms: connect them to your email, CRM or storage software
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${data.get('name')}! Your ${data.get('unit')} unit is on hold. We'll call to confirm today.`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
