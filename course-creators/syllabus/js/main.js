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

// Study pace planner: set your course's total hours (video plus exercises) and lesson count,
// and the weekly time options visitors can pick from.
const COURSE = { hours: 18, lessons: 42 };
const HOURS = [
  { hours: 1, note: 'a week', tip: 'Two 30-minute sessions: one lesson and its exercise each time.' },
  { hours: 2, note: 'a week', tip: 'Three short sessions, say Monday, Wednesday and Saturday.' },
  { hours: 3, note: 'a week', tip: 'A lesson a day on weekdays, with the exercises at the weekend.' },
  { hours: 5, note: 'a week', tip: 'The fast track: a module a week, with time to redo exercises.' }
];

const planner = document.querySelector('[data-planner]');
if (planner) {
  const hoursBox = planner.querySelector('[data-hours]');
  const startInput = planner.querySelector('[data-start]');
  let selected = 1;

  hoursBox.innerHTML = HOURS.map((option, index) => `
    <label class="choice"><input type="radio" name="hours" value="${index}"${index === selected ? ' checked' : ''}>
      <strong>${option.hours} h</strong><span>${option.note}</span></label>`).join('');

  const today = new Date();
  startInput.value = today.toISOString().slice(0, 10);

  const render = () => {
    const option = HOURS[selected];
    const weeks = Math.ceil(COURSE.hours / option.hours);
    const start = startInput.value ? new Date(startInput.value + 'T12:00:00') : today;
    const finish = new Date(start);
    finish.setDate(finish.getDate() + weeks * 7);
    planner.querySelector('[data-finish]').textContent = finish.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
    planner.querySelector('[data-weeks]').textContent = weeks;
    planner.querySelector('[data-per-week]').textContent = Math.ceil(COURSE.lessons / weeks);
    planner.querySelector('[data-tip]').textContent = option.tip;
  };

  hoursBox.addEventListener('change', event => {
    selected = Number(event.target.value);
    render();
  });
  startInput.addEventListener('change', render);
  render();
}

// Enroll buttons: link them to your course platform's checkout pages instead
document.querySelectorAll('[data-enroll]').forEach(button => button.addEventListener('click', event => {
  event.preventDefault();
  const note = document.querySelector('[data-enroll-note]');
  if (note) note.textContent = `Connect "${button.dataset.enroll}" to your checkout page (Teachable, Thinkific, Podia, Gumroad, Stripe…).`;
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
