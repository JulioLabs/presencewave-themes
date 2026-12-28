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

// Rooms: change these to your own. "night" is the room for one guest, with everything included;
// SECOND_GUEST is added per night for a second guest's meals, yoga and the bathhouse.
const ROOMS = { garden: { name: 'Garden room', night: 340 }, sea: { name: 'Sea room', night: 420 }, suite: { name: 'Marsh suite', night: 560 } };
const SECOND_GUEST = 160;

const money = value => `$${Math.round(value).toLocaleString('en-US')}`;
const rooms = document.querySelector('[data-rooms]');
const stay = document.querySelector('[data-stay]');
if (rooms && stay) {
  const summary = document.querySelector('[data-stay-summary]');
  const render = () => {
    const room = ROOMS[new FormData(rooms).get('room')];
    const nights = Number(stay.querySelector('[name=nights]').value);
    const guests = Number(stay.querySelector('[name=guests]').value);
    const total = nights * (room.night + (guests === 2 ? SECOND_GUEST : 0));
    stay.querySelector('[data-total]').innerHTML = `<strong>${money(total)}</strong>
      <span>${room.name}, ${nights} nights${guests === 2 ? `, ${money(total / 2)} per person` : ''}</span>`;
    if (summary) summary.value = `${room.name}, ${nights} nights, ${guests === 2 ? '2 guests' : '1 guest'} (${money(total)})`;
  };
  rooms.addEventListener('change', render);
  stay.addEventListener('change', render);
  render();
}

// Forms: connect them to your email, CRM or booking tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${new FormData(form).get('name')}! ${form.dataset.contactForm}`;
  const keep = form.querySelector('[data-stay-summary]')?.value;
  form.reset();
  if (keep) form.querySelector('[data-stay-summary]').value = keep;
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
