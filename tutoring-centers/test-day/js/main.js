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

// Study plan: test date + current and target score → weeks left and a weekly plan.
// A rough rule of thumb, not a promise: tune POINTS_PER_HOUR and the phases to your own results.
const TESTS = {
  sat: { name: 'SAT', min: 400, max: 1600, step: 10, current: 1150, target: 1300, pointsPerHour: 3 },
  act: { name: 'ACT', min: 1, max: 36, step: 1, current: 23, target: 27, pointsPerHour: 0.08 }
};
const DAY = 24 * 60 * 60 * 1000;
let timer;
const plan = document.querySelector('[data-plan]');
const dateInput = plan?.querySelector('[name="date"]');

function isoDate(date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

if (plan) {
  const today = new Date();
  dateInput.min = isoDate(new Date(today.getTime() + 7 * DAY));
  dateInput.value = isoDate(new Date(today.getTime() + 70 * DAY));
  const out = document.querySelector('[data-plan-output]');

  const setTest = () => {
    const test = TESTS[plan.querySelector('[name="test"]:checked').value];
    ['current', 'target'].forEach(name => {
      const field = plan.querySelector(`[name="${name}"]`);
      Object.assign(field, { min: test.min, max: test.max, step: test.step, value: test[name] });
    });
  };

  const render = () => {
    const test = TESTS[plan.querySelector('[name="test"]:checked').value];
    const current = Number(plan.querySelector('[name="current"]').value);
    const target = Number(plan.querySelector('[name="target"]').value);
    const testDate = new Date(`${dateInput.value}T08:00`);
    const weeks = Math.max(1, Math.floor((testDate - new Date()) / (7 * DAY)));
    const gain = Math.max(0, target - current);
    const hours = Math.max(2, Math.min(10, Math.ceil(gain / test.pointsPerHour / weeks)));
    const sessions = hours <= 3 ? 1 : hours <= 6 ? 2 : 3;
    const practiceTests = Math.max(2, Math.min(6, Math.round(weeks / 2)));

    out.querySelector('[data-weeks]').textContent = weeks;
    out.querySelector('[data-hours]').textContent = hours;
    out.querySelector('[data-tests]').textContent = practiceTests;
    const third = Math.max(1, Math.round(weeks / 3));
    out.querySelector('[data-phases]').innerHTML = [
      [`Weeks 1–${third}`, `A full ${test.name} practice test, then the skills that cost the most points.`],
      [`Weeks ${third + 1}–${Math.max(third + 1, weeks - 2)}`, `${sessions} session${sessions > 1 ? 's' : ''} a week on weak sections, timed drills and a practice test every other Saturday.`],
      ['Final 2 weeks', 'Timing, test-day routine and one last practice test under real conditions.']
    ].map(([when, what]) => `<li><strong>${when}</strong><span>${what}</span></li>`).join('');
    out.querySelector('[data-summary]').textContent = gain
      ? `About ${hours} hours a week for ${weeks} weeks to aim for +${gain} points on the ${test.name}.`
      : `You're already at your target. A few practice tests will keep you sharp for the ${test.name}.`;
    startCountdown(testDate);
  };

  plan.addEventListener('change', event => {
    if (event.target.name === 'test') setTest();
    render();
  });
  plan.addEventListener('input', render);
  setTest();
  render();
}

// Countdown to the chosen test date
function startCountdown(target) {
  const box = document.querySelector('[data-countdown]');
  if (!box) return;
  clearInterval(timer);
  const tick = () => {
    const left = Math.max(0, target - new Date());
    const parts = { days: Math.floor(left / DAY), hours: Math.floor(left / 3600000) % 24, minutes: Math.floor(left / 60000) % 60 };
    Object.entries(parts).forEach(([key, value]) => { box.querySelector(`[data-${key}]`).textContent = value; });
    box.querySelector('[data-date]').textContent = target.toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
  };
  tick();
  timer = setInterval(tick, 30000);
}

// Enroll form: connect it to your email or CRM
document.querySelector('[data-enroll-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('[data-enroll-note]').textContent = `Thanks, ${data.get('name')}! We'll email your diagnostic test time today.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
