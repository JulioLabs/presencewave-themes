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

// Detail builder: change these to your own packages, prices and times.
// Package prices are for the smallest size; "factor" scales price and time for bigger vehicles.
const SIZES = [
  { id: 'car', label: 'Coupe or sedan', factor: 1 },
  { id: 'suv', label: 'SUV or crossover', factor: 1.2 },
  { id: 'xl', label: 'Truck, van or 3-row', factor: 1.35 }
];
const PACKAGES = [
  { id: 'wash', label: 'Wash & Seal', price: 89, hours: 1.5 },
  { id: 'interior', label: 'Interior Reset', price: 179, hours: 3 },
  { id: 'full', label: 'Full Detail', price: 329, hours: 6 },
  { id: 'coat', label: 'Correction & Coat', price: 1190, hours: 16 }
];
const EXTRAS = [
  { id: 'pet', label: 'Pet hair removal', price: 45, hours: 0.75 },
  { id: 'headlights', label: 'Headlight restoration', price: 79, hours: 0.75 },
  { id: 'engine', label: 'Engine bay detail', price: 59, hours: 0.5 },
  { id: 'glass', label: 'Glass coating', price: 99, hours: 0.5 }
];
const DEFAULT_PACKAGE = 'full';

const builder = document.querySelector('[data-builder]');
if (builder) {
  const radio = (name, item, checked) =>
    `<label class="option"><input type="radio" name="${name}" value="${item.id}"${checked ? ' checked' : ''}><span>${item.label}${item.price ? `<small>from $${item.price.toLocaleString('en-US')}</small>` : ''}</span></label>`;
  builder.querySelector('[data-sizes]').innerHTML = SIZES.map((size, index) => radio('size', size, index === 0)).join('');
  builder.querySelector('[data-packages]').innerHTML = PACKAGES.map(item => radio('package', item, item.id === DEFAULT_PACKAGE)).join('');
  builder.querySelector('[data-extras]').innerHTML = EXTRAS.map(extra =>
    `<label class="extra"><input type="checkbox" name="extra" value="${extra.id}"><span><span>${extra.label}<small> +$${extra.price}</small></span></span></label>`).join('');
  const money = value => `$${(Math.round(value / 5) * 5).toLocaleString('en-US')}`;
  const duration = hours => hours >= 8 ? `${Math.ceil(hours / 8)} studio days` : `about ${Math.round(hours * 2) / 2} hours`;
  let summary = '';

  const render = () => {
    const data = new FormData(builder);
    const size = SIZES.find(item => item.id === data.get('size'));
    const pack = PACKAGES.find(item => item.id === data.get('package'));
    const extras = EXTRAS.filter(extra => data.getAll('extra').includes(extra.id));
    const price = pack.price * size.factor + extras.reduce((sum, extra) => sum + extra.price, 0);
    const hours = pack.hours * size.factor + extras.reduce((sum, extra) => sum + extra.hours, 0);
    document.querySelector('[data-price]').textContent = money(price);
    document.querySelector('[data-time]').textContent = duration(hours);
    document.querySelector('[data-lines]').innerHTML = [
      `<li><span>${pack.label}, ${size.label.toLowerCase()}</span><span>${money(pack.price * size.factor)}</span></li>`,
      ...extras.map(extra => `<li><span>${extra.label}</span><span>$${extra.price}</span></li>`)
    ].join('');
    summary = `${pack.label} for a ${size.label.toLowerCase()}${extras.length ? ` with ${extras.map(extra => extra.label.toLowerCase()).join(', ')}` : ''}: ${money(price)}, ${duration(hours)}.`;
  };
  builder.addEventListener('change', render);
  render();

  // Carry the detail into the booking form
  document.querySelector('[data-use-build]')?.addEventListener('click', () => {
    const notes = document.querySelector('[data-build-notes]');
    if (notes) notes.value = summary;
  });
}

// Forms: connect them to your email, CRM or booking software
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${data.get('name')}! We'll text you to confirm the day.`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
