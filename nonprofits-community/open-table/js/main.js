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

// Volunteer shifts: change these to your own. "spots" is how many places are still open.
const SHIFTS = [
  { id: 'mon-pm', day: 'Monday', time: '3:30–7:30pm', label: 'Evening pantry', spots: 4 },
  { id: 'wed-am', day: 'Wednesday', time: '9:30am–1:30pm', label: 'Morning pantry', spots: 2 },
  { id: 'wed-sort', day: 'Wednesday', time: '2–4pm', label: 'Sorting donations', spots: 6 },
  { id: 'sat-am', day: 'Saturday', time: '8:30am–12:30pm', label: 'Saturday pantry', spots: 1 },
  { id: 'sat-garden', day: 'Saturday', time: '12:30–2:30pm', label: 'Community garden', spots: 5 }
];
// Jobs volunteers can choose, with what each one needs
const ROLES = [
  { id: 'greeter', name: 'Greeter', note: 'Welcome neighbors and keep the line moving.' },
  { id: 'shelves', name: 'Stocking shelves', note: 'Some lifting, up to 25 lb.' },
  { id: 'carry', name: 'Carry-out helper', note: 'Walk groceries to cars and the bus stop.' },
  { id: 'translate', name: 'Translator', note: 'Spanish, Arabic or another language. Tell us which.' }
];

const shiftList = document.querySelector('[data-shift-list]');
const summary = document.querySelector('[data-summary]');
const choice = { day: 'all', shift: null, role: ROLES[0].id };

const renderShifts = () => {
  if (!shiftList) return;
  const shown = SHIFTS.filter(shift => choice.day === 'all' || shift.day === choice.day);
  shiftList.innerHTML = shown.length ? shown.map(shift => `<button class="shift" type="button" data-shift="${shift.id}" aria-pressed="${choice.shift === shift.id}">
      <span><strong>${shift.day}, ${shift.time}</strong><small>${shift.label}</small></span>
      <span class="spots ${shift.spots <= 2 ? 'low' : ''}">${shift.spots} ${shift.spots === 1 ? 'spot' : 'spots'} left</span>
    </button>`).join('') : '<p class="empty">No open shifts that day. Try another day.</p>';
  const shift = SHIFTS.find(s => s.id === choice.shift);
  const role = ROLES.find(r => r.id === choice.role);
  summary.innerHTML = `<p class="summary-tag">Your shift</p>
    <h3>${shift ? 'Ready to sign up' : 'Pick a shift'}</h3>
    <p>What would you like to do?</p>
    <div class="roles" role="group" aria-label="Job">${ROLES.map(r => `<button type="button" data-role="${r.id}" aria-pressed="${r.id === choice.role}">${r.name}</button>`).join('')}</div>
    <dl>
      <div><dt>When</dt><dd>${shift ? `${shift.day}, ${shift.time}` : '—'}</dd></div>
      <div><dt>Shift</dt><dd>${shift ? shift.label : '—'}</dd></div>
      <div><dt>Job</dt><dd>${role.name}</dd></div>
    </dl>
    <p>${role.note}</p>
    <a class="button button-warm" href="#signup" data-use-shift ${shift ? '' : 'aria-disabled="true"'}>Use this shift</a>`;
};

document.querySelector('[data-day-filter]')?.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  event.currentTarget.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
  choice.day = button.dataset.value;
  renderShifts();
});

document.addEventListener('click', event => {
  const shift = event.target.closest('[data-shift]');
  if (shift) { choice.shift = shift.dataset.shift; renderShifts(); }
  const role = event.target.closest('[data-role]');
  if (role) { choice.role = role.dataset.role; renderShifts(); }
  const use = event.target.closest('[data-use-shift]');
  if (use) {
    const picked = SHIFTS.find(s => s.id === choice.shift);
    if (!picked) { event.preventDefault(); return; }
    const field = document.querySelector('[data-shift-field]');
    if (field) field.value = `${picked.day}, ${picked.time} · ${picked.label} · ${ROLES.find(r => r.id === choice.role).name}`;
  }
});
renderShifts();

// Forms: connect them to your email or volunteer tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(form).get('name');
  form.querySelector('[data-contact-note]').textContent = `${name ? `Thanks, ${name}! ` : 'Thanks! '}${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
