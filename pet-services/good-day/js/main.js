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

// Visit planner: replace the services, prices, extras and checklists with your own.
// "prices" are starting prices by size (small, medium, large, giant); "unit" says what the price covers.
const SIZES = [
  { id: 'small', name: 'Small', note: 'under 20 lb' },
  { id: 'medium', name: 'Medium', note: '20–50 lb' },
  { id: 'large', name: 'Large', note: '50–90 lb' },
  { id: 'giant', name: 'Giant', note: '90 lb +' }
];
const SERVICES = [
  { id: 'groom', name: 'Grooming', form: 'Grooming', unit: 'per groom', time: ['1.5 hours', '2 hours', '2.5 hours', '3 hours'], prices: [55, 70, 90, 110],
    extras: [['Teeth brushing', 12], ['Nail grind', 10], ['Blueberry facial', 8], ['De-shedding treatment', 20]],
    bring: ['Vaccination record (rabies)', 'Your dog on a leash', 'A photo of a haircut you like', 'Notes on any sore spots'] },
  { id: 'daycare', name: 'Daycare', form: 'Daycare', unit: 'per day', time: ['7am to 7pm drop-off and pick-up'], prices: [35, 35, 38, 40],
    extras: [['Bath before pick-up', 25], ['Puzzle toy lunch', 6], ['One-on-one play', 15], ['Photo update', 0]],
    bring: ['Vaccination record (rabies, DHPP, bordetella)', 'A flat collar with tags', 'Lunch, if your dog eats midday', 'A 20-minute meet and greet first'] },
  { id: 'boarding', name: 'Boarding', form: 'Boarding', unit: 'per night', time: ['Check-in from 7am, check-out by noon'], prices: [48, 52, 58, 64],
    extras: [['Daily playgroup', 15], ['Bedtime tuck-in and treat', 5], ['Bath on the last day', 25], ['Evening photo update', 0]],
    bring: ['Vaccination record (rabies, DHPP, bordetella)', 'Food in daily bags, labeled', 'Any medication, with instructions', 'A toy or a T-shirt that smells like home'] },
  { id: 'walk', name: 'Dog walks', form: 'Dog walks', unit: 'per walk', time: ['30 minutes, weekdays 10am to 3pm'], prices: [25, 25, 25, 28],
    extras: [['60 minutes instead of 30', 15], ['Second dog', 8], ['Feed and fresh water', 5], ['Text and photo after', 0]],
    bring: ['A spare key or door code', 'Leash and harness by the door', 'Treats your dog loves', 'Anything that scares your dog'] }
];

const planner = document.querySelector('[data-planner]');
const state = { service: SERVICES[0], size: 1, extras: new Set() };
const money = value => '$' + value.toLocaleString('en-US');

function radio(container, name, items, checkedIndex, onChange) {
  container.innerHTML = '';
  items.forEach((item, index) => {
    const label = document.createElement('label');
    label.className = 'choice';
    label.innerHTML = `<input type="radio" name="${name}" value="${item.id}" ${index === checkedIndex ? 'checked' : ''}>
      <span>${item.name}${item.note ? `<small>${item.note}</small>` : ''}</span>`;
    label.querySelector('input').addEventListener('change', () => onChange(index));
    container.append(label);
  });
}

function renderExtras() {
  const box = planner.querySelector('[data-extras]');
  box.innerHTML = '';
  state.service.extras.forEach(([name, price], index) => {
    const label = document.createElement('label');
    label.className = 'extra';
    label.innerHTML = `<input type="checkbox" value="${index}" ${state.extras.has(index) ? 'checked' : ''}>
      <span>${name}</span><span>${price ? '+' + money(price) : 'free'}</span>`;
    label.querySelector('input').addEventListener('change', event => {
      event.target.checked ? state.extras.add(index) : state.extras.delete(index);
      renderEstimate();
    });
    box.append(label);
  });
}

function plan() {
  const service = state.service;
  const extras = [...state.extras].map(index => service.extras[index]);
  const total = service.prices[state.size] + extras.reduce((sum, [, price]) => sum + price, 0);
  const time = service.time[Math.min(state.size, service.time.length - 1)];
  return { service, extras, total, time };
}

function renderEstimate() {
  const { service, extras, total, time } = plan();
  planner.querySelector('[data-estimate-total]').textContent = `from ${money(total)}`;
  planner.querySelector('[data-estimate-label]').textContent = `Estimated ${service.unit}`;
  planner.querySelector('[data-estimate-meta]').textContent = `${SIZES[state.size].name} dog · ${time}${extras.length ? ' · ' + extras.length + ' extra' + (extras.length > 1 ? 's' : '') : ''}`;
  planner.querySelector('[data-bring]').innerHTML = service.bring.map(item => `<li>${item}</li>`).join('');
}

if (planner) {
  radio(planner.querySelector('[data-service-choices]'), 'service', SERVICES, 0, index => {
    state.service = SERVICES[index];
    state.extras.clear();
    renderExtras();
    renderEstimate();
  });
  radio(planner.querySelector('[data-size-choices]'), 'size', SIZES, state.size, index => {
    state.size = index;
    renderEstimate();
  });
  renderExtras();
  renderEstimate();

  planner.querySelector('[data-plan-book]').addEventListener('click', () => {
    const { service, extras, total } = plan();
    const planField = document.querySelector('[data-book-plan]');
    const serviceField = document.querySelector('[data-book-service]');
    if (planField) planField.value = `${service.name}, ${SIZES[state.size].name.toLowerCase()} dog${extras.length ? ', ' + extras.map(([name]) => name.toLowerCase()).join(', ') : ''} (from ${money(total)} ${service.unit})`;
    if (serviceField) serviceField.value = service.form;
  });
}

// Booking form: connect it to your email, CRM or booking tool
document.querySelector('[data-book-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('[data-book-note]').textContent = `Thank you, ${data.get('name')}! We can't wait to meet ${data.get('dog')}. We'll reply within a few hours.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
