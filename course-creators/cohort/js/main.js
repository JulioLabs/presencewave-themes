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

// Cohort settings: your time zone, the sessions (date and start time in YOUR time zone),
// session length, when enrollment closes and how many seats are taken.
const COHORT = {
  timeZone: 'America/New_York',
  minutes: 90,
  enrollmentCloses: '2027-01-29T23:59',
  seats: 40,
  seatsTaken: 31,
  sessions: [
    ['2027-02-02T17:00', 'Week 1', 'Spreadsheets to SQL'],
    ['2027-02-04T17:00', 'Week 1', 'Filtering and sorting'],
    ['2027-02-09T17:00', 'Week 2', 'Joins without tears'],
    ['2027-02-11T17:00', 'Week 2', 'Project 1: the sales dashboard'],
    ['2027-02-16T17:00', 'Week 3', 'Grouping and cohorts'],
    ['2027-02-18T17:00', 'Week 3', 'Project 2: churn'],
    ['2027-02-23T17:00', 'Week 4', 'Statistics you actually need'],
    ['2027-02-25T17:00', 'Week 4', 'Project 3: A/B test readout'],
    ['2027-03-02T17:00', 'Week 5', 'Telling the story with charts'],
    ['2027-03-04T17:00', 'Week 5', 'Capstone clinic'],
    ['2027-03-09T17:00', 'Week 6', 'Presenting findings'],
    ['2027-03-11T17:00', 'Week 6', 'Demo day']
  ]
};

// Time zones visitors can switch to; their own zone is added and selected automatically.
const ZONES = ['America/Los_Angeles', 'America/Denver', 'America/Chicago', 'America/New_York', 'America/Sao_Paulo',
  'Europe/London', 'Europe/Berlin', 'Africa/Lagos', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Singapore', 'Asia/Tokyo', 'Australia/Sydney'];

// Converts a wall-clock time in a time zone ("2027-02-02T17:00" in America/New_York) to a Date.
function zonedTime(local, timeZone) {
  const [date, time] = local.split('T');
  const [y, m, d] = date.split('-').map(Number);
  const [h, min] = time.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, h, min);
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
    .formatToParts(new Date(guess)).map(part => [part.type, part.value]));
  const asZone = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
  return new Date(guess - (asZone - guess));
}

const zoneSelect = document.querySelector('[data-timezone]');
const list = document.querySelector('[data-sessions]');
if (zoneSelect && list) {
  const mine = Intl.DateTimeFormat().resolvedOptions().timeZone || COHORT.timeZone;
  const zones = ZONES.includes(mine) ? ZONES : [mine, ...ZONES];
  zoneSelect.innerHTML = zones.map(zone => `<option value="${zone}"${zone === mine ? ' selected' : ''}>${zone.replace(/_/g, ' ').replace('/', ' · ')}${zone === mine ? ' (yours)' : ''}</option>`).join('');

  const render = () => {
    const timeZone = zoneSelect.value;
    const day = new Intl.DateTimeFormat(undefined, { timeZone, weekday: 'short', month: 'short', day: 'numeric' });
    const hour = new Intl.DateTimeFormat(undefined, { timeZone, hour: 'numeric', minute: '2-digit' });
    list.innerHTML = COHORT.sessions.map(([local, week, title]) => {
      const start = zonedTime(local, COHORT.timeZone);
      const end = new Date(start.getTime() + COHORT.minutes * 60000);
      return `<li class="session"><span class="session-week">${week}</span><span class="session-title">${title}</span>
        <span class="session-time"><strong>${day.format(start)}</strong>${hour.format(start)}–${hour.format(end)}</span></li>`;
    }).join('');
    const first = zonedTime(COHORT.sessions[0][0], COHORT.timeZone);
    document.querySelector('[data-session-note]').textContent = `Shown in ${timeZone.replace(/_/g, ' ')} time. Every session is recorded and posted within the hour.`;
    document.querySelectorAll('[data-cohort-start]').forEach(el => { el.textContent = new Intl.DateTimeFormat(undefined, { timeZone, month: 'long', day: 'numeric' }).format(first); });
  };
  zoneSelect.addEventListener('change', render);
  render();
}

// Enrollment countdown and seats
const countdown = document.querySelector('[data-countdown]');
if (countdown) {
  const closes = zonedTime(COHORT.enrollmentCloses, COHORT.timeZone);
  const tick = () => {
    const left = Math.max(0, closes - Date.now());
    countdown.querySelector('[data-days]').textContent = Math.floor(left / 86400000);
    countdown.querySelector('[data-hours]').textContent = String(Math.floor(left / 3600000) % 24).padStart(2, '0');
    countdown.querySelector('[data-minutes]').textContent = String(Math.floor(left / 60000) % 60).padStart(2, '0');
    if (!left) document.querySelector('.card-label').textContent = 'Enrollment is closed: apply for the next cohort';
  };
  tick();
  setInterval(tick, 30000);
  document.querySelector('[data-seats-text]').textContent = `${COHORT.seatsTaken} of ${COHORT.seats}`;
  document.querySelector('[data-seats-bar]').style.width = `${Math.round(COHORT.seatsTaken / COHORT.seats * 100)}%`;
}

// Application form: connect it to your email, CRM or application tool
document.querySelector('[data-apply-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('[data-apply-note]').textContent = `Thanks, ${data.get('name')}! We'll reply within two working days.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
