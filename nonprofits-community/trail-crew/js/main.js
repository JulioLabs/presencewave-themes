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

// Next clean-up: set NEXT_CLEANUP to a date ('2027-04-17T09:00'), or leave it empty
// to count down to the coming Saturday at CLEANUP_HOUR.
const NEXT_CLEANUP = '';
const CLEANUP_HOUR = 9;

const nextSaturday = () => {
  const date = new Date();
  date.setDate(date.getDate() + ((6 - date.getDay() + 7) % 7));
  date.setHours(CLEANUP_HOUR, 0, 0, 0);
  if (date <= new Date()) date.setDate(date.getDate() + 7);
  return date;
};
const target = NEXT_CLEANUP ? new Date(NEXT_CLEANUP) : nextSaturday();
const nextDate = document.querySelector('[data-next-date]');
if (nextDate) nextDate.textContent = target.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + `, ${target.toLocaleTimeString('en-US', { hour: 'numeric' })}`;

const tick = () => {
  const left = Math.max(0, target - new Date());
  const parts = { days: Math.floor(left / 864e5), hours: Math.floor(left / 36e5) % 24, minutes: Math.floor(left / 6e4) % 60, seconds: Math.floor(left / 1e3) % 60 };
  Object.entries(parts).forEach(([unit, value]) => {
    const el = document.querySelector(`[data-unit="${unit}"]`);
    if (el) el.textContent = value;
  });
};
tick();
setInterval(tick, 1000);

// Crew planner: gear per person. Change these to fit your clean-ups.
const GEAR = { bagsPerPerson: 0.5, grabbersPerAdult: 1, bucketsPerGroup: 3 };
const crew = { adults: 2, kids: 0 };
const kit = document.querySelector('[data-kit]');
const ownGloves = document.querySelector('[data-own-gloves]');
const waders = document.querySelector('[data-waders]');

const crewText = () => `${crew.adults} ${crew.adults === 1 ? 'adult' : 'adults'}${crew.kids ? `, ${crew.kids} ${crew.kids === 1 ? 'kid' : 'kids'}` : ''}${ownGloves.checked ? ', own gloves' : ''}${waders.checked ? ', waders' : ''}`;

const renderKit = () => {
  if (!kit) return;
  const people = crew.adults + crew.kids;
  const gloves = ownGloves.checked ? 0 : people;
  const items = [
    [gloves, gloves === 1 ? 'pair of gloves' : 'pairs of gloves'],
    [crew.adults * GEAR.grabbersPerAdult + crew.kids, 'grabbers'],
    [Math.max(1, Math.ceil(people * GEAR.bagsPerPerson)), 'trash bags'],
    [Math.min(GEAR.bucketsPerGroup, people), 'buckets']
  ];
  const tooManyKids = crew.kids > crew.adults * 3;
  kit.innerHTML = `<p class="eyebrow">Your crew</p>
    <h3>${people} ${people === 1 ? 'person' : 'people'}</h3>
    <ul class="kit-list">${items.map(([count, label]) => `<li><strong>${count}</strong>${label}</li>`).join('')}</ul>
    <p class="kit-note">${tooManyKids ? 'Kids work with an adult: please bring one adult for every three kids.' : waders.checked ? 'We\'ll pair your wader with a crew lead for the water work.' : 'We\'ll give your group its own stretch of creek and a crew lead.'}</p>
    <a class="button" href="#signup" data-use-crew>Use this crew</a>`;
};

document.addEventListener('click', event => {
  const step = event.target.closest('[data-step]');
  if (step) {
    const key = step.dataset.step;
    crew[key] = Math.min(30, Math.max(key === 'adults' ? 1 : 0, crew[key] + Number(step.dataset.by)));
    document.querySelector(`[data-count="${key}"]`).textContent = crew[key];
    renderKit();
  }
  if (event.target.closest('[data-use-crew]')) {
    const field = document.querySelector('[data-crew-field]');
    if (field) field.value = crewText();
  }
});
ownGloves?.addEventListener('change', renderKit);
waders?.addEventListener('change', renderKit);
renderKit();

// Forms: connect them to your email or volunteer tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(form).get('name');
  form.querySelector('[data-contact-note]').textContent = `${name ? `Thanks, ${name}! ` : 'Thanks! '}${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
