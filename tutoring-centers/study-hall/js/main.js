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

// Open weekly slots: keep this list current. "subjects" are the subjects you teach in that slot,
// "format" is in-person, online or both, and "time" is afternoon, evening or weekend.
const SLOTS = [
  { day: 'Monday', hours: '4:00–5:00 pm', time: 'afternoon', format: 'both', subjects: ['Algebra', 'Geometry'] },
  { day: 'Monday', hours: '7:30–8:30 pm', time: 'evening', format: 'online', subjects: ['Calculus', 'Physics', 'SAT math'] },
  { day: 'Tuesday', hours: '5:00–6:00 pm', time: 'afternoon', format: 'in-person', subjects: ['Algebra', 'Geometry', 'SAT math'] },
  { day: 'Wednesday', hours: '6:30–7:30 pm', time: 'evening', format: 'both', subjects: ['Physics', 'Calculus'] },
  { day: 'Thursday', hours: '4:00–5:00 pm', time: 'afternoon', format: 'online', subjects: ['Algebra', 'SAT math'] },
  { day: 'Thursday', hours: '8:00–9:00 pm', time: 'evening', format: 'online', subjects: ['Calculus', 'Physics'] },
  { day: 'Saturday', hours: '10:00–11:00 am', time: 'weekend', format: 'in-person', subjects: ['Algebra', 'Geometry', 'Calculus', 'Physics', 'SAT math'] },
  { day: 'Sunday', hours: '4:00–5:00 pm', time: 'weekend', format: 'online', subjects: ['SAT math', 'Algebra'] }
];
const FORMAT_LABEL = { 'in-person': 'In person', online: 'Online', both: 'In person or online' };

const finder = document.querySelector('[data-finder]');
if (finder) {
  const list = document.querySelector('[data-slots]');
  const count = document.querySelector('[data-slot-count]');
  const render = () => {
    const subject = finder.querySelector('[name="subject"]').value;
    const format = finder.querySelector('[name="format"]:checked').value;
    const time = finder.querySelector('[name="time"]').value;
    const matches = SLOTS.filter(slot =>
      (!subject || slot.subjects.includes(subject)) &&
      (slot.format === 'both' || slot.format === format) &&
      (!time || slot.time === time));
    count.textContent = `${matches.length} open slot${matches.length === 1 ? '' : 's'} this term`;
    list.innerHTML = matches.length ? matches.map(slot => `<article class="slot">
        <strong>${slot.day}, ${slot.hours}</strong>
        <span>${FORMAT_LABEL[slot.format]} · ${slot.subjects.join(', ')}</span>
        <a class="button button-line button-small" href="#request" data-slot="${slot.day} ${slot.hours} (${format === 'online' ? 'online' : 'in person'})">Request this slot</a>
      </article>`).join('')
      : '<p class="slot-empty">No open slot matches. Ask anyway: a waitlist spot often opens within a few weeks.</p>';
  };
  finder.addEventListener('change', render);
  list.addEventListener('click', event => {
    const link = event.target.closest('[data-slot]');
    if (!link) return;
    document.querySelector('#request-slot').value = link.dataset.slot;
    const subject = finder.querySelector('[name="subject"]').value;
    if (subject) document.querySelector('#request-subject').value = subject;
  });
  render();
}

// Request form: connect it to your email or scheduling tool
document.querySelector('[data-request-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('[data-request-note]').textContent = `Thank you, ${data.get('name')}. I'll reply within a day to confirm the first session.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
