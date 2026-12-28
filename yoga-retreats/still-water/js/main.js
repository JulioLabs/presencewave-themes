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

// Retreats: change these to your own. "inDays" is how many days from now the retreat starts (use real dates if
// you prefer), "nights" its length, "shared" and "private" the price per person, "left" the places still open.
const RETREATS = [
  { id: 'reset', name: 'Weekend Reset', focus: 'rest', nights: 2, inDays: 18, shared: 420, private: 560, left: 4, teacher: 'Lena' },
  { id: 'flow', name: 'Slow Flow Weekend', focus: 'yoga', nights: 2, inDays: 32, shared: 440, private: 590, left: 7, teacher: 'Jonah' },
  { id: 'trail', name: 'Trail and Mat', focus: 'hike', nights: 5, inDays: 46, shared: 980, private: 1290, left: 2, teacher: 'Lena' },
  { id: 'quiet', name: 'Quiet Mornings', focus: 'silence', nights: 5, inDays: 74, shared: 1040, private: 1360, left: 9, teacher: 'Ama' },
  { id: 'deep', name: 'Deep Rest Week', focus: 'rest', nights: 7, inDays: 103, shared: 1390, private: 1820, left: 6, teacher: 'Ama' },
  { id: 'spring', name: 'Spring Practice Weekend', focus: 'yoga', nights: 2, inDays: 130, shared: 420, private: 560, left: 12, teacher: 'Jonah' }
];
const LENGTHS = { 2: 'Weekend', 5: 'Five days', 7: 'A week' };
const FOCUS = { yoga: 'Yoga', rest: 'Rest and sleep', hike: 'Hiking', silence: 'Silence' };

const money = value => `$${value.toLocaleString('en-US')}`;
const startDate = retreat => { const date = new Date(); date.setDate(date.getDate() + retreat.inDays); return date; };
const dates = retreat => {
  const start = startDate(retreat);
  const end = new Date(start); end.setDate(end.getDate() + retreat.nights);
  const format = date => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${format(start)} – ${format(end)}`;
};
const card = (retreat, room) => `<article class="retreat">
  <p class="retreat-date">${dates(retreat)}</p>
  <h3>${retreat.name}</h3>
  <p class="retreat-facts">${LENGTHS[retreat.nights]} · ${FOCUS[retreat.focus]} · with ${retreat.teacher}</p>
  <p class="retreat-price">${money(retreat[room])} <small>per person, ${room} room</small></p>
  <p class="retreat-left${retreat.left <= 3 ? ' low' : ''}">${retreat.left === 1 ? '1 place left' : `${retreat.left} places left`}</p>
  <a class="button" href="index.html#book" data-hold="${retreat.id}">Hold my place</a>
</article>`;

const retreatSelect = document.querySelector('[data-retreat-select]');
if (retreatSelect) {
  retreatSelect.innerHTML = RETREATS.map(retreat => `<option value="${retreat.id}">${retreat.name}, ${dates(retreat)}</option>`).join('') + '<option value="any">Not sure yet</option>';
  const wanted = new URLSearchParams(location.search).get('retreat');
  if (wanted) retreatSelect.value = wanted;
}

const finder = document.querySelector('[data-finder]');
if (finder) {
  // "When" offers this month and the next five
  finder.querySelector('[data-months]').innerHTML = '<option value="any">Any time</option>' + Array.from({ length: 6 }, (_, index) => {
    const month = new Date(); month.setDate(1); month.setMonth(month.getMonth() + index);
    return `<option value="${month.getFullYear()}-${month.getMonth()}">${month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</option>`;
  }).join('');

  const render = () => {
    const data = new FormData(finder);
    const room = data.get('room');
    const matches = RETREATS.filter(retreat => {
      const start = startDate(retreat);
      return (data.get('month') === 'any' || data.get('month') === `${start.getFullYear()}-${start.getMonth()}`)
        && (data.get('length') === 'any' || Number(data.get('length')) === retreat.nights)
        && (data.get('focus') === 'any' || data.get('focus') === retreat.focus);
    });
    document.querySelector('[data-count]').textContent = matches.length === 1 ? '1 retreat fits' : `${matches.length} retreats fit`;
    document.querySelector('[data-retreats]').innerHTML = matches.map(retreat => card(retreat, room)).join('')
      || '<p class="retreat-empty">Nothing fits all of that yet. Try another month or length, or hold a place with “Not sure yet” and we\'ll write when new dates open.</p>';
  };
  finder.addEventListener('change', render);
  render();
}

const list = document.querySelector('[data-retreat-list]');
if (list) list.innerHTML = RETREATS.map(retreat => card(retreat, 'shared')).join('');

// "Hold my place" picks the retreat in the booking form
document.addEventListener('click', event => {
  const link = event.target.closest('[data-hold]');
  if (!link) return;
  if (retreatSelect) retreatSelect.value = link.dataset.hold;
  else link.href = `index.html?retreat=${link.dataset.hold}#book`;
});

// Forms: connect them to your email, CRM or booking tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${new FormData(form).get('name')}! ${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
