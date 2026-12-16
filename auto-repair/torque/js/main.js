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

// Repair estimator: change these to your own prices and times.
// "factor" scales parts and labor for the vehicle type; each service has a low and high price and the hours it takes.
const VEHICLES = [
  { id: 'compact', label: 'Compact or sedan', factor: 1 },
  { id: 'suv', label: 'SUV or minivan', factor: 1.15 },
  { id: 'truck', label: 'Pickup truck', factor: 1.25 },
  { id: 'euro', label: 'European', factor: 1.4 }
];
const SERVICES = [
  { id: 'oil', label: 'Oil change', note: 'Synthetic, filter, 30-point check', low: 59, high: 89, hours: 0.75 },
  { id: 'brakes', label: 'Brake pads', note: 'One axle, with caliper service', low: 189, high: 289, hours: 1.5 },
  { id: 'rotors', label: 'Pads and rotors', note: 'One axle', low: 349, high: 529, hours: 2 },
  { id: 'diag', label: 'Check engine light', note: 'Diagnosis, credited to the repair', low: 129, high: 129, hours: 1 },
  { id: 'tires', label: 'Mount and balance', note: 'Four tires, you bring or buy', low: 99, high: 129, hours: 1 },
  { id: 'align', label: 'Alignment', note: 'Four-wheel, with printout', low: 119, high: 149, hours: 1 },
  { id: 'battery', label: 'Battery', note: 'Test, battery and fitting', low: 189, high: 289, hours: 0.5 },
  { id: 'ac', label: 'A/C recharge', note: 'Leak test and recharge', low: 149, high: 229, hours: 1 }
];
const SAME_DAY_HOURS = 3;   // jobs up to this long: drop off in the morning, ready the same day
const WAIT_HOURS = 1;       // jobs up to this long: customers can wait

const estimator = document.querySelector('[data-estimator]');
if (estimator) {
  estimator.querySelector('[data-vehicles]').innerHTML = VEHICLES.map((vehicle, index) =>
    `<label class="chip"><input type="radio" name="vehicle" value="${vehicle.id}"${index === 0 ? ' checked' : ''}><span>${vehicle.label}</span></label>`).join('');
  estimator.querySelector('[data-services]').innerHTML = SERVICES.map((service, index) =>
    `<label class="pick"><input type="checkbox" name="service" value="${service.id}"${index < 2 ? ' checked' : ''}><span><span>${service.label}<small>${service.note}</small></span></span></label>`).join('');
  const money = value => `$${(Math.round(value / 5) * 5).toLocaleString('en-US')}`;
  const hoursText = hours => hours < 1 ? `${Math.round(hours * 60)} min` : `${Math.round(hours * 2) / 2} ${hours <= 1 ? 'hour' : 'hours'}`;
  let summary = '';

  const render = () => {
    const data = new FormData(estimator);
    const vehicle = VEHICLES.find(item => item.id === data.get('vehicle'));
    const picked = SERVICES.filter(service => data.getAll('service').includes(service.id));
    const low = picked.reduce((sum, service) => sum + service.low, 0) * vehicle.factor;
    const high = picked.reduce((sum, service) => sum + service.high, 0) * vehicle.factor;
    const hours = picked.reduce((sum, service) => sum + service.hours, 0);
    const dropoff = hours === 0 ? '—' : hours <= WAIT_HOURS ? 'Wait for it' : hours <= SAME_DAY_HOURS ? 'Same day' : 'Morning, next day';
    document.querySelector('[data-price]').textContent = picked.length ? `${money(low)}–${money(high)}` : '$0';
    document.querySelector('[data-time]').textContent = picked.length ? hoursText(hours) : '—';
    document.querySelector('[data-dropoff]').textContent = dropoff;
    summary = picked.length
      ? `Estimate: ${picked.map(service => service.label).join(', ')} on a ${vehicle.label.toLowerCase()}, about ${hoursText(hours)}, ${money(low)}–${money(high)}.`
      : '';
  };
  estimator.addEventListener('change', render);
  render();

  // Carry the estimate into the booking form
  document.querySelector('[data-use-estimate]')?.addEventListener('click', () => {
    const notes = document.querySelector('[data-estimate-notes]');
    if (notes && summary) notes.value = summary;
  });
}

// Forms: connect them to your email, CRM or shop software
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${data.get('name')}! We'll text you to confirm a time.`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
