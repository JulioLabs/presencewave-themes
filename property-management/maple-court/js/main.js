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

// Apartments: the building has FLOORS floors with six windows each (one window = one apartment).
// List only the open ones; every other window stays dark. "line" is the window, 1 to 6 from the left.
const FLOORS = 4;
const PLANS = {
  studio: { label: 'Studio', sqft: 460, rooms: [[8, 8, 184, 124, 'Room'], [196, 8, 96, 60, 'Kitchen'], [196, 72, 96, 60, 'Bath']] },
  one: { label: 'One bedroom', sqft: 640, rooms: [[8, 8, 140, 124, 'Living room'], [152, 8, 140, 76, 'Bedroom'], [152, 88, 66, 44, 'Bath'], [222, 88, 70, 44, 'Kitchen']] },
  two: { label: 'Two bedrooms', sqft: 890, rooms: [[8, 8, 110, 124, 'Living room'], [122, 8, 84, 72, 'Bedroom'], [210, 8, 82, 72, 'Bedroom'], [122, 84, 84, 48, 'Kitchen'], [210, 84, 82, 48, 'Bath']] }
};
const OPEN = [
  { floor: 4, line: 2, plan: 'one', rent: 1540, faces: 'Street, morning sun', free: 'Now' },
  { floor: 4, line: 5, plan: 'two', rent: 2080, faces: 'Corner, garden and street', free: 'In 3 weeks' },
  { floor: 3, line: 1, plan: 'studio', rent: 1190, faces: 'Street', free: 'Now' },
  { floor: 3, line: 4, plan: 'one', rent: 1495, faces: 'Garden, quiet side', free: 'In 2 weeks' },
  { floor: 2, line: 3, plan: 'two', rent: 1960, faces: 'Street, bay window', free: 'Now' },
  { floor: 1, line: 6, plan: 'studio', rent: 1120, faces: 'Garden, step-free', free: 'In 5 weeks' }
];

const windows = document.querySelector('[data-windows]');
if (windows) {
  const number = unit => `${unit.floor}0${unit.line}`;
  const find = id => OPEN.find(unit => number(unit) === id);
  let selected = number(OPEN[0]);

  for (let floor = FLOORS; floor >= 1; floor--) {
    for (let line = 1; line <= 6; line++) {
      const unit = OPEN.find(item => item.floor === floor && item.line === line);
      const pane = document.createElement(unit ? 'button' : 'span');
      pane.className = unit ? 'window open' : 'window';
      if (unit) {
        pane.type = 'button';
        pane.dataset.id = number(unit);
        pane.setAttribute('aria-label', `Apartment ${number(unit)}, ${PLANS[unit.plan].label}, $${unit.rent} a month`);
      } else {
        pane.setAttribute('aria-hidden', 'true');
      }
      windows.append(pane);
    }
  }

  const show = id => {
    selected = id;
    const unit = find(id);
    const plan = PLANS[unit.plan];
    windows.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', button.dataset.id === id));
    document.querySelector('[data-unit]').innerHTML = `
      <h2>Apartment ${id}</h2>
      <p class="unit-price">$${unit.rent.toLocaleString('en-US')} a month</p>
      <svg viewBox="0 0 300 140" role="img" aria-label="Floor plan: ${plan.rooms.map(room => room[4]).join(', ')}">
        ${plan.rooms.map(([x, y, w, h, label]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fdf6ec" stroke="#2c1720" stroke-width="3"/><text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-family="Karla, sans-serif" font-size="12" fill="#2c1720">${label}</text>`).join('')}
      </svg>
      <ul><li>Plan <strong>${plan.label}</strong></li><li>Size <strong>${plan.sqft} sq ft</strong></li><li>Faces <strong>${unit.faces}</strong></li><li>Free <strong>${unit.free}</strong></li></ul>
      <a class="button" href="#visit">Visit ${id}</a>`;
    // Carry the apartment into the visit form
    document.querySelector('[data-visit-unit]').textContent = `You're looking at apartment ${id}, ${plan.label.toLowerCase()}.`;
    document.querySelector('[data-unit-field]').value = id;
  };
  windows.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) show(button.dataset.id);
  });
  document.querySelector('[data-filters]').addEventListener('change', event => {
    const type = event.target.value;
    const fits = unit => type === 'all' || unit.plan === type;
    windows.querySelectorAll('button').forEach(button => button.classList.toggle('dim', !fits(find(button.dataset.id))));
    if (!fits(find(selected))) show(number(OPEN.find(fits) || OPEN[0]));
  });
  show(selected);
}

// Forms: connect them to your email, CRM or property management software
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${new FormData(form).get('name')}! ${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
