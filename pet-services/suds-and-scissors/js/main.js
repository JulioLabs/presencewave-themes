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

// Groom estimator: replace the prices and times with your own.
// Each service has a base price and minutes for a small dog; size and coat multiply both.
const OPTIONS = {
  service: [
    { id: 'bath', name: 'Bath & Brush', price: 45, minutes: 60 },
    { id: 'full', name: 'Full Groom', price: 65, minutes: 90 },
    { id: 'puppy', name: "Puppy's First", price: 35, minutes: 45, flat: true },
    { id: 'cat', name: 'Cat Groom', price: 75, minutes: 75, cat: true }
  ],
  size: [
    { id: 'xs', name: 'Tiny', note: 'under 10 lb', factor: 0.9 },
    { id: 's', name: 'Small', note: '10–25 lb', factor: 1 },
    { id: 'm', name: 'Medium', note: '25–50 lb', factor: 1.3 },
    { id: 'l', name: 'Large', note: '50–90 lb', factor: 1.65 },
    { id: 'xl', name: 'X-Large', note: '90 lb +', factor: 2 }
  ],
  coat: [
    { id: 'short', name: 'Short & smooth', factor: 0.9 },
    { id: 'double', name: 'Double coat', factor: 1.2 },
    { id: 'curly', name: 'Curly or doodle', factor: 1.3 },
    { id: 'long', name: 'Long & silky', factor: 1.15 }
  ]
};
const ADDONS = [
  ['Blueberry facial', 10, 5], ['Teeth brushing', 12, 5], ['Paw balm', 8, 5],
  ['De-shedding', 22, 20], ['Nail grind', 10, 10], ['Pawdicure color', 15, 10]
];

const form = document.querySelector('[data-estimator]');
const chosen = { service: 1, size: 1, coat: 2 };
const added = new Set();
const round5 = value => Math.round(value / 5) * 5;
const duration = minutes => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours} hr` : '', rest ? `${rest} min` : ''].filter(Boolean).join(' ');
};

function estimate() {
  const service = OPTIONS.service[chosen.service];
  const size = OPTIONS.size[chosen.size];
  const coat = OPTIONS.coat[chosen.coat];
  const factor = service.flat ? 1 : service.cat ? coat.factor : size.factor * coat.factor;
  const extras = [...added].map(index => ADDONS[index]);
  const low = round5(service.price * factor) + extras.reduce((sum, [, price]) => sum + price, 0);
  const high = service.flat ? low : round5(low * 1.2);
  const minutes = round5(service.minutes * (service.flat ? 1 : factor) + extras.reduce((sum, [, , time]) => sum + time, 0));
  return { service, size, coat, extras, low, high, minutes };
}

function render() {
  const { low, high, minutes } = estimate();
  form.querySelector('[data-range]').textContent = low === high ? `$${low}` : `$${low}–$${high}`;
  form.querySelector('[data-time]').textContent = `Estimate · about ${duration(minutes)} at the salon`;
}

if (form) {
  Object.entries(OPTIONS).forEach(([group, items]) => {
    const box = form.querySelector(`[data-pills="${group}"]`);
    items.forEach((item, index) => {
      const pill = document.createElement('label');
      pill.className = 'pill';
      pill.innerHTML = `<input type="radio" name="${group}" ${index === chosen[group] ? 'checked' : ''}>${item.name}${item.note ? `<small>${item.note}</small>` : ''}`;
      pill.querySelector('input').addEventListener('change', () => { chosen[group] = index; render(); });
      box.append(pill);
    });
  });
  const addons = form.querySelector('[data-addons]');
  ADDONS.forEach(([name, price], index) => {
    const addon = document.createElement('label');
    addon.className = 'addon';
    addon.innerHTML = `<input type="checkbox"><span>${name}</span><span>+$${price}</span>`;
    addon.querySelector('input').addEventListener('change', event => {
      event.target.checked ? added.add(index) : added.delete(index);
      render();
    });
    addons.append(addon);
  });
  render();

  form.querySelector('[data-estimate-book]').addEventListener('click', () => {
    const { service, size, coat, extras, low, high } = estimate();
    const field = document.querySelector('[data-book-estimate]');
    const pet = service.cat ? 'cat' : `${size.name.toLowerCase()} dog, ${coat.name.toLowerCase()}`;
    if (field) field.value = `${service.name}, ${pet}${extras.length ? ', ' + extras.map(([name]) => name.toLowerCase()).join(', ') : ''}: $${low}${high > low ? '–$' + high : ''}`;
  });
}

// Appointment form: connect it to your booking tool, email or CRM
document.querySelector('[data-book-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('[data-book-note]').textContent = `Thanks, ${data.get('name')}! We'll text you the first open time for ${data.get('pet')}.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
