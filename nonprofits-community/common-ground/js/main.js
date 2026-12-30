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

// Events: change these to your own. "kind" is the filter: meeting, social or cleanup.
const EVENTS = [
  { id: 'mar-meeting', day: 12, month: 'MAR', kind: 'meeting', title: 'Monthly meeting: the Elm and 4th crosswalk', when: 'Thursday, 7pm · Elm Park Library' },
  { id: 'mar-cleanup', day: 22, month: 'MAR', kind: 'cleanup', title: 'Spring clean-up in Elm Park', when: 'Saturday, 9am–noon · meet at the playground' },
  { id: 'apr-social', day: 4, month: 'APR', kind: 'social', title: 'Coffee on the corner', when: 'Saturday, 10am · outside Rosa\'s Bakery' },
  { id: 'apr-meeting', day: 9, month: 'APR', kind: 'meeting', title: 'Monthly meeting: park lights update', when: 'Thursday, 7pm · Elm Park Library' },
  { id: 'apr-trees', day: 26, month: 'APR', kind: 'cleanup', title: 'Tree planting on Linden', when: 'Saturday, 9am · gloves and shovels provided' },
  { id: 'may-social', day: 17, month: 'MAY', kind: 'social', title: 'Block party on Maple', when: 'Saturday, 2–7pm · music, grills and a bouncy castle' }
];
const KINDS = { meeting: 'Meeting', social: 'Social', cleanup: 'Clean-up' };

let kind = 'all';
let picked = null;
const eventField = document.querySelector('[data-event-field]');
if (eventField) eventField.innerHTML = EVENTS.map(e => `<option value="${e.id}">${e.month} ${e.day} · ${e.title}</option>`).join('');

const renderEvents = () => document.querySelectorAll('[data-event-list]').forEach(list => {
  const limit = Number(list.dataset.limit) || EVENTS.length;
  const shown = EVENTS.filter(e => kind === 'all' || e.kind === kind).slice(0, limit);
  list.innerHTML = shown.length ? shown.map(e => `<article class="event ${picked === e.id ? 'picked' : ''}">
      <p class="event-day">${e.day}<small>${e.month}</small></p>
      <div><p class="event-kind">${KINDS[e.kind]}</p><h3>${e.title}</h3><p>${e.when}</p></div>
      <a class="button button-small" href="${eventField ? '#rsvp' : `events.html?event=${e.id}#rsvp`}" data-rsvp="${e.id}">RSVP</a>
    </article>`).join('') : '<p class="empty">Nothing of that kind coming up. Check back soon.</p>';
});

document.querySelector('[data-kind-filter]')?.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  event.currentTarget.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
  kind = button.dataset.value;
  renderEvents();
});
document.addEventListener('click', event => {
  const rsvp = event.target.closest('[data-rsvp]');
  if (!rsvp || !eventField) return;
  picked = rsvp.dataset.rsvp;
  eventField.value = picked;
  renderEvents();
});
// Coming from another page with an event: events.html?event=<id>#rsvp
const fromUrl = new URLSearchParams(location.search).get('event');
if (eventField && EVENTS.some(e => e.id === fromUrl)) { picked = fromUrl; eventField.value = fromUrl; }
renderEvents();

// Forms: connect them to your email or membership tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(form).get('name');
  form.querySelector('[data-contact-note]').textContent = `${name ? `Thanks, ${name}! ` : 'Thanks! '}${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
