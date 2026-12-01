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

// Golden hour planner. Sunrise and sunset in minutes after midnight, mid-month, local time (with daylight saving).
// These are for central Colorado: replace them with the times for your area.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SUN = [
  [7 * 60 + 18, 17 * 60 + 2], [6 * 60 + 58, 17 * 60 + 37], [7 * 60 + 13, 19 * 60 + 7], [6 * 60 + 26, 19 * 60 + 36],
  [5 * 60 + 50, 20 * 60 + 3], [5 * 60 + 33, 20 * 60 + 28], [5 * 60 + 45, 20 * 60 + 27], [6 * 60 + 11, 19 * 60 + 58],
  [6 * 60 + 38, 19 * 60 + 13], [7 * 60 + 5, 18 * 60 + 25], [6 * 60 + 39, 16 * 60 + 47], [7 * 60 + 9, 16 * 60 + 36]
];
// How each landscape changes the plan: minutes the light is lost early behind ridges, and what we'd suggest
const LANDSCAPES = {
  mountains: { lose: 30, when: 'sunrise', tip: 'Sunrise on the mountain is quiet and calm: we start in the dark with headlamps and reach the viewpoint as the light hits the peaks.' },
  desert: { lose: 0, when: 'sunset', tip: 'Midday in the desert is harsh and hot. We meet in the late afternoon, then stay for the blue hour and the stars.' },
  coast: { lose: 0, when: 'sunset', tip: 'On the coast the sun sets over the water. Fog often clears in the afternoon, so evenings are the safer bet.' },
  forest: { lose: 15, when: 'sunset', tip: 'Trees soften the light, so the forest works at almost any hour. Golden hour turns the aspens glowing.' }
};

const clock = minutes => {
  const h = Math.floor(minutes / 60) % 24;
  const m = String(Math.round(minutes % 60)).padStart(2, '0');
  return `${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}`;
};
const pct = minutes => (minutes / (24 * 60)) * 100 + '%';

const planner = document.querySelector('[data-planner]');
const monthSelect = document.querySelector('[data-month]');
if (planner && monthSelect) {
  MONTHS.forEach((name, index) => monthSelect.add(new Option(name, index)));
  monthSelect.value = 8; // September

  const update = () => {
    const data = new FormData(planner);
    const month = Number(data.get('month'));
    const place = LANDSCAPES[data.get('landscape')];
    const [rise, set] = SUN[month];
    const lastLight = set - place.lose; // the sun drops behind the ridge earlier
    const golden = lastLight - 60;
    const start = place.when === 'sunrise' ? rise - 75 : golden - 60;
    document.querySelector('[data-sunrise]').textContent = clock(rise);
    document.querySelector('[data-sunset]').textContent = clock(set);
    document.querySelector('[data-golden]').textContent = clock(golden);
    const morning = document.querySelector('[data-bar-morning]');
    const evening = document.querySelector('[data-bar-evening]');
    morning.style.left = pct(rise); morning.style.width = pct(60);
    evening.style.left = pct(golden); evening.style.width = pct(60);
    const plan = `${MONTHS[month]} ${data.get('landscape')} elopement, starting around ${clock(start)}`;
    document.querySelector('[data-plan]').innerHTML = `
      <p>Suggested start: <strong>${clock(start)}</strong>, for ${place.when === 'sunrise' ? 'sunrise vows' : 'vows in the golden hour'}.</p>
      <p>${place.tip}</p>
      <a class="button button-small" href="#inquire" data-plan-use>Plan around this light</a>`;
    document.querySelector('[data-plan-use]').addEventListener('click', () => {
      const when = document.querySelector('[data-inquire-when]');
      const message = document.querySelector('[data-inquire-message]');
      if (when) when.value = MONTHS[month];
      if (message && !message.value) message.value = plan + '.';
    });
  };
  planner.addEventListener('change', update);
  update();
}

// Inquiry form: connect it to your email or CRM
document.querySelector('[data-inquire-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const names = new FormData(event.target).get('names');
  document.querySelector('[data-inquire-note]').textContent = `Thanks, ${names}! I'll reply within two days with ideas.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
