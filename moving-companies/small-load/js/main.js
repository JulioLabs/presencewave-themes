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

// Item checklist: "load" is how much of a cargo van an item fills (a van is 100);
// "minutes" is the time to carry it out and in. Change these and the vehicles to your own.
const ITEMS = [
  { name: 'Sofa', load: 18, minutes: 20, heavy: true },
  { name: 'Armchair', load: 8, minutes: 8 },
  { name: 'Bed and mattress', load: 16, minutes: 25, heavy: true },
  { name: 'Dresser', load: 10, minutes: 12, heavy: true },
  { name: 'Desk', load: 8, minutes: 12 },
  { name: 'Dining table', load: 10, minutes: 12 },
  { name: 'Chair', load: 2, minutes: 3 },
  { name: 'TV', load: 3, minutes: 6 },
  { name: 'Washer or dryer', load: 10, minutes: 20, heavy: true },
  { name: 'Fridge', load: 12, minutes: 25, heavy: true },
  { name: 'Bookcase', load: 6, minutes: 8 },
  { name: 'Boxes (each)', load: 1.5, minutes: 1.5 }
];
const VEHICLES = [
  { name: 'Cargo van', capacity: 100, rate: 119 },
  { name: '15-ft truck', capacity: 220, rate: 149 },
  { name: '20-ft truck', capacity: 380, rate: 179 }
];
const DRIVE_MINUTES = 40;   // a typical drive across town
const MIN_HOURS = 2;

const list = document.querySelector('[data-items]');
if (list) {
  const counts = ITEMS.map(() => 0);
  counts[ITEMS.length - 1] = 10;
  counts[0] = 1;
  list.innerHTML = ITEMS.map((item, index) => `<li data-index="${index}">
      <span class="item-name">${item.name}</span>
      <span class="counter">
        <button type="button" data-step="-1" aria-label="One less ${item.name.toLowerCase()}">−</button>
        <output>0</output>
        <button type="button" data-step="1" aria-label="One more ${item.name.toLowerCase()}">+</button>
      </span>
    </li>`).join('');
  let summary = '';

  const render = () => {
    list.querySelectorAll('li').forEach(row => {
      const count = counts[row.dataset.index];
      row.querySelector('output').textContent = count;
      row.classList.toggle('on', count > 0);
    });
    const load = ITEMS.reduce((sum, item, index) => sum + item.load * counts[index], 0);
    const minutes = ITEMS.reduce((sum, item, index) => sum + item.minutes * counts[index], 0);
    const out = name => document.querySelector(`[data-${name}]`);
    if (!load) {
      out('vehicle').textContent = 'Add some items';
      ['crew', 'time', 'price'].forEach(name => { out(name).textContent = '—'; });
      summary = '';
      return;
    }
    const vehicle = VEHICLES.find(v => load <= v.capacity) || VEHICLES[VEHICLES.length - 1];
    const heavy = ITEMS.filter((item, index) => item.heavy && counts[index]).length;
    const crew = load > 220 || heavy >= 4 ? 3 : 2;
    const hours = Math.max(MIN_HOURS, Math.ceil(((minutes * 2) / crew * 2 + DRIVE_MINUTES) / 30) / 2);
    const rate = vehicle.rate + (crew - 2) * 45;
    out('vehicle').textContent = load > VEHICLES[VEHICLES.length - 1].capacity ? 'More than a small move: ask for a quote' : vehicle.name;
    out('crew').textContent = `${crew} movers`;
    out('time').textContent = `about ${hours} hours`;
    out('price').textContent = `$${Math.round(rate * hours)}–$${Math.round(rate * (hours + 0.5))}`;
    summary = ITEMS.map((item, index) => counts[index] ? `${counts[index]} × ${item.name.replace(' (each)', '')}` : '').filter(Boolean).join(', ');
  };

  list.addEventListener('click', event => {
    const button = event.target.closest('[data-step]');
    if (!button) return;
    const index = Number(button.closest('li').dataset.index);
    counts[index] = Math.max(0, Math.min(40, counts[index] + Number(button.dataset.step)));
    render();
  });
  render();

  document.querySelector('[data-use-list]')?.addEventListener('click', () => {
    const notes = document.querySelector('[data-list-notes]');
    if (notes && summary) notes.value = summary;
  });
}

// Forms: connect them to your email, CRM or booking tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${data.get('name')}! We'll text you a price and a time shortly.`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
