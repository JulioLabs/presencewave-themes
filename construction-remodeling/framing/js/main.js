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

// Build types and their phases in weeks. "before" phases happen before you break ground.
// Change these to your own typical schedules.
const BUILDS = [
  { id: 'home', name: 'Custom home', size: '2,400–3,500 sq ft', phases: [
    { name: 'Design and permits', weeks: 12, before: true }, { name: 'Site and foundation', weeks: 6 }, { name: 'Framing and roof', weeks: 8 },
    { name: 'Systems and insulation', weeks: 7 }, { name: 'Drywall and finishes', weeks: 12 }, { name: 'Punch list and keys', weeks: 3 }] },
  { id: 'addition', name: 'Addition', size: '300–800 sq ft', phases: [
    { name: 'Design and permits', weeks: 8, before: true }, { name: 'Foundation', weeks: 3 }, { name: 'Framing and roof', weeks: 4 },
    { name: 'Systems and insulation', weeks: 3 }, { name: 'Drywall and finishes', weeks: 6 }, { name: 'Punch list and keys', weeks: 2 }] },
  { id: 'remodel', name: 'Whole-home remodel', size: 'Up to 3,000 sq ft', phases: [
    { name: 'Design and permits', weeks: 8, before: true }, { name: 'Demolition', weeks: 2 }, { name: 'Structure and framing', weeks: 4 },
    { name: 'Systems and insulation', weeks: 5 }, { name: 'Drywall and finishes', weeks: 10 }, { name: 'Punch list and keys', weeks: 2 }] },
  { id: 'adu', name: 'ADU or garage', size: '400–900 sq ft', phases: [
    { name: 'Design and permits', weeks: 8, before: true }, { name: 'Site and foundation', weeks: 3 }, { name: 'Framing and roof', weeks: 4 },
    { name: 'Systems and insulation', weeks: 3 }, { name: 'Drywall and finishes', weeks: 6 }, { name: 'Punch list and keys', weeks: 2 }] }
];

const typesEl = document.querySelector('[data-types]');
const startEl = document.querySelector('[data-start]');
const timelineEl = document.querySelector('[data-timeline]');
const monthName = d => d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
const state = { build: BUILDS[0] };

// Start month choices: the next 12 months
const now = new Date();
for (let i = 1; i <= 12; i++) {
  const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
  startEl.insertAdjacentHTML('beforeend', `<option value="${d.toISOString()}">${monthName(d)}</option>`);
}
startEl.selectedIndex = 3;

const render = () => {
  const build = state.build;
  const start = new Date(startEl.value);
  const before = build.phases.filter(p => p.before).reduce((t, p) => t + p.weeks, 0);
  const total = build.phases.reduce((t, p) => t + p.weeks, 0);
  const onSite = total - before;
  const finish = new Date(start.getTime() + onSite * 7 * 86400000);
  typesEl.innerHTML = BUILDS.map((b, i) => `<button type="button" data-type="${i}" aria-pressed="${b === build}">${b.name}<small>${b.size}</small></button>`).join('');
  let at = 0;
  const rows = build.phases.map(p => {
    const left = (at / total) * 100, width = (p.weeks / total) * 100;
    at += p.weeks;
    return `<div class="phase"><span>${p.name}<small>${p.weeks} weeks${p.before ? ', before ground-breaking' : ''}</small></span>
      <div class="track"><div class="bar ${p.before ? 'soft' : ''}" style="left:${left}%;width:${width}%"></div></div></div>`;
  }).join('');
  const designStart = new Date(start.getTime() - before * 7 * 86400000);
  timelineEl.innerHTML = `<p class="eyebrow">Your schedule</p>
    <h3>${onSite} weeks on site</h3>
    <p class="finish">Keys in ${monthName(finish)}</p>
    ${rows}
    <div class="months"><span>${monthName(designStart)}</span><span>${monthName(finish)}</span></div>
    <a class="button" href="#contact" data-use-plan>Plan this build with us</a>
    <small class="note">Typical for our projects, not a promise: weather, permit review and long-lead materials can move it. Design starts about ${Math.round(before / 4.3)} months before ground-breaking.</small>`;
};

typesEl.addEventListener('click', event => {
  const b = event.target.closest('[data-type]');
  if (b) { state.build = BUILDS[b.dataset.type]; render(); }
});
startEl.addEventListener('change', render);
timelineEl.addEventListener('click', event => {
  if (!event.target.closest('[data-use-plan]')) return;
  const field = document.querySelector('[data-plan-field]');
  if (field) field.value = `${state.build.name}, break ground in ${monthName(new Date(startEl.value))}`;
});
render();

// Forms: connect them to your email or CRM
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(form).get('name');
  form.querySelector('[data-contact-note]').textContent = `${name ? `Thanks, ${name}! ` : 'Thanks! '}${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
