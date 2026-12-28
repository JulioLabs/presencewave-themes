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

// Retreats: change these to your own. "inDays" is how many days from now the retreat starts (Friday),
// "price" is per person in a shared room. "why" is what the quiz says when it picks this one.
const RETREATS = [
  { id: 'coast', name: 'Salt and Stillness', place: 'On the coast', inDays: 24, price: 495, why: 'Slow mornings, long beach walks and gentle classes. The softest weekend we run.' },
  { id: 'hills', name: 'Hill Flow', place: 'In the hills', inDays: 52, price: 545, why: 'Two strong classes a day, with time to work on the poses you never get to in a 60-minute class.' },
  { id: 'desert', name: 'Desert Light', place: 'In the desert', inDays: 87, price: 595, why: 'Sunrise hikes, stargazing and yoga in between. Something new every day.' }
];

const startDate = retreat => { const date = new Date(); date.setDate(date.getDate() + retreat.inDays); return date; };
const weekend = retreat => {
  const start = startDate(retreat);
  const end = new Date(start); end.setDate(end.getDate() + 2);
  return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
};

const list = document.querySelector('[data-retreat-list]');
if (list) list.innerHTML = RETREATS.map(retreat => `<article class="retreat">
  <p class="retreat-when">${weekend(retreat)} · ${retreat.place}</p>
  <h3>${retreat.name}</h3>
  <p>${retreat.why}</p>
  <p class="retreat-price">$${retreat.price} <small>per person</small></p>
</article>`).join('');

const retreatSelect = document.querySelector('[data-retreat-select]');
if (retreatSelect) retreatSelect.innerHTML = RETREATS.map(retreat => `<option value="${retreat.id}">${retreat.name}, ${weekend(retreat)}</option>`).join('');

// Quiz: each answer gives points to the retreats it suits; the highest score wins
const POINTS = {
  goal: { rest: { coast: 2 }, practice: { hills: 2 }, adventure: { desert: 2 } },
  level: { new: { coast: 1 }, regular: { coast: 1, desert: 1 }, strong: { hills: 1 } },
  energy: { low: { coast: 2 }, mid: { hills: 1, desert: 1 }, high: { desert: 1, hills: 1 } }
};
const quiz = document.querySelector('[data-quiz]');
if (quiz) {
  const render = () => {
    const data = new FormData(quiz);
    const score = Object.fromEntries(RETREATS.map(retreat => [retreat.id, 0]));
    Object.keys(POINTS).forEach(question => Object.entries(POINTS[question][data.get(question)] || {})
      .forEach(([id, points]) => { score[id] += points; }));
    const pick = RETREATS.reduce((best, retreat) => (score[retreat.id] > score[best.id] ? retreat : best), RETREATS[0]);
    document.querySelector('[data-result]').innerHTML = `<p class="result-meta">Your retreat</p>
      <h3>${pick.name}</h3>
      <p class="result-meta">${weekend(pick)} · ${pick.place} · from $${pick.price}</p>
      <p>${pick.why}</p>
      <a class="button button-plum" href="#book" data-pick="${pick.id}">Save my spot</a>`;
  };
  quiz.addEventListener('change', render);
  render();
  document.querySelector('[data-result]').addEventListener('click', event => {
    const link = event.target.closest('[data-pick]');
    if (link && retreatSelect) retreatSelect.value = link.dataset.pick;
  });
}

// Forms: connect them to your email, CRM or booking tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${new FormData(form).get('name')}! ${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
