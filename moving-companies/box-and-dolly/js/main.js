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

// Move cost estimator: change these to your own crews, rates and times.
// "hours" is the usual time on the clock for that home with no stairs and a short drive.
const SIZES = [
  { id: 'studio', label: 'Studio', crew: 2, hours: 3 },
  { id: '1br', label: '1 bedroom', crew: 2, hours: 4 },
  { id: '2br', label: '2 bedrooms', crew: 3, hours: 5 },
  { id: '3br', label: '3 bedrooms', crew: 3, hours: 7 },
  { id: '4br', label: '4+ bedrooms', crew: 4, hours: 9 }
];
const RATES = { 2: 129, 3: 169, 4: 209 };        // per hour, crew and truck included
const TRUCK_FEE = 89;                             // one-time truck and fuel fee
const DRIVE_HOURS = [0, 1, 2];                    // extra hours by distance option
const STAIRS_HOURS = 0.5;                         // extra hours per flight, at each end
const PACKING = { none: { hours: 0, rate: 0 }, kitchen: { hours: 2, rate: 49 }, full: { hours: 0.4, rate: 49, share: true } };

const estimator = document.querySelector('[data-estimator]');
if (estimator) {
  estimator.querySelector('[data-sizes]').innerHTML = SIZES.map((size, index) =>
    `<label class="chip"><input type="radio" name="size" value="${size.id}"${index === 2 ? ' checked' : ''}><span>${size.label}</span></label>`).join('');
  const money = value => `$${(Math.round(value / 10) * 10).toLocaleString('en-US')}`;
  let summary = '';

  const render = () => {
    const data = new FormData(estimator);
    const size = SIZES.find(item => item.id === data.get('size'));
    const stairs = Number(data.get('stairsFrom')) + Number(data.get('stairsTo'));
    const hours = size.hours + DRIVE_HOURS[Number(data.get('distance'))] + stairs * STAIRS_HOURS;
    const packing = PACKING[data.get('packing')];
    const packHours = packing.share ? hours * packing.hours * size.crew : packing.hours * 2;
    const total = hours * RATES[size.crew] + TRUCK_FEE + packHours * packing.rate;
    const low = total * 0.9;
    const high = total * 1.15;
    document.querySelector('[data-price]').textContent = `${money(low)}–${money(high)}`;
    document.querySelector('[data-crew]').textContent = `${size.crew} movers`;
    document.querySelector('[data-hours]').textContent = `${Math.floor(hours)}–${Math.ceil(hours * 1.15)} hours`;
    summary = `Estimate: ${size.label}, ${size.crew} movers, about ${Math.round(hours)} hours, ${money(low)}–${money(high)}.`;
  };
  estimator.addEventListener('change', render);
  render();

  // Carry the estimate into the quote form
  document.querySelector('[data-use-estimate]')?.addEventListener('click', () => {
    const notes = document.querySelector('[data-estimate-notes]');
    const sizeSelect = document.querySelector('.quote-form [name="size"]');
    const label = SIZES.find(item => item.id === new FormData(estimator).get('size')).label;
    if (sizeSelect) sizeSelect.value = label;
    if (notes) notes.value = summary;
  });
}

// Forms: connect them to your email, CRM or moving software
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${data.get('name')}! We'll be in touch within a few hours.`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
