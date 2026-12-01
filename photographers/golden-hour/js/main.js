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

// Mini-session days: replace with your own. "left" is how many families can still book that time.
const MINIS = [
  { id: 'orchard', name: 'Fall orchard minis', date: '2027-10-09', place: 'Hillside apple orchard', price: 195, scene: 'scene-orchard',
    slots: [['3:00 pm', 0], ['3:30 pm', 1], ['4:00 pm', 0], ['4:30 pm', 2], ['5:00 pm', 1], ['5:30 pm', 0]] },
  { id: 'holiday', name: 'Holiday lights minis', date: '2027-12-04', place: 'The studio, with the tree up', price: 175, scene: 'scene-nursery',
    slots: [['10:00 am', 1], ['10:30 am', 1], ['11:00 am', 1], ['11:30 am', 0], ['1:00 pm', 1], ['1:30 pm', 1]] },
  { id: 'beach', name: 'Summer beach minis', date: '2028-06-17', place: 'Crescent Beach at sunset', price: 195, scene: 'scene-beach',
    slots: [['6:00 pm', 1], ['6:30 pm', 1], ['7:00 pm', 1], ['7:30 pm', 1], ['8:00 pm', 1], ['8:30 pm', 1]] }
];

const nice = value => new Date(value + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const spotsLeft = mini => mini.slots.reduce((sum, [, left]) => sum + left, 0);

const days = document.querySelector('[data-mini-days]');
const detail = document.querySelector('[data-mini-detail]');
const grid = document.querySelector('[data-slot-grid]');
const slotField = document.querySelector('[data-book-slot]');
const sessionField = document.querySelector('[data-book-session]');

function showMini(mini) {
  detail.innerHTML = `<p class="mini-detail-title">${mini.name}</p>
    <p class="mini-detail-meta">${nice(mini.date)} · ${mini.place} · $${mini.price}</p>`;
  grid.innerHTML = '';
  mini.slots.forEach(([time, left]) => {
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'slot';
    slot.disabled = left === 0;
    slot.innerHTML = `${time}<small>${left === 0 ? 'Booked' : left === 1 ? '1 spot' : left + ' spots'}</small>`;
    slot.addEventListener('click', () => {
      grid.querySelectorAll('.slot').forEach(other => other.classList.remove('is-chosen'));
      slot.classList.add('is-chosen');
      grid.querySelector('.slot-chosen')?.remove();
      const chosen = document.createElement('p');
      chosen.className = 'slot-chosen';
      chosen.style.gridColumn = '1 / -1';
      chosen.innerHTML = `${mini.name}, ${time}. <a href="#book">Finish booking</a>`;
      grid.append(chosen);
      if (slotField) slotField.value = `${mini.name}, ${nice(mini.date)}, ${time}`;
      if (sessionField) sessionField.value = 'Mini-session';
    });
    grid.append(slot);
  });
}

if (days) {
  MINIS.forEach((mini, index) => {
    const left = spotsLeft(mini);
    const option = document.createElement('label');
    option.className = 'mini-day';
    option.innerHTML = `<input type="radio" name="mini" value="${mini.id}" ${index === 0 ? 'checked' : ''}>
      <div class="mini-thumb scene ${mini.scene}" aria-hidden="true"></div>
      <div><strong>${mini.name}</strong><span>${nice(mini.date)}</span>
      <span class="mini-left">${left === 0 ? 'Fully booked' : left + (left === 1 ? ' spot left' : ' spots left')}</span></div>`;
    option.querySelector('input').addEventListener('change', () => showMini(mini));
    days.append(option);
  });
  showMini(MINIS[0]);
  const next = document.querySelector('[data-next-mini]');
  if (next) next.textContent = `${MINIS[0].name}, ${new Date(MINIS[0].date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}

// Booking form: connect it to your email, CRM or booking tool
document.querySelector('[data-book-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(event.target).get('name');
  document.querySelector('[data-book-note]').textContent = `Thank you, ${name}! I'll reply within one day.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
