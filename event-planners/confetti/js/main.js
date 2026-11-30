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

// Event picker: replace with your own occasions, packages and prices.
const EVENTS = {
  birthday: { name: 'Birthday', emoji: '🎂', extras: ['A theme, decor and a custom cake', 'Entertainment, from a DJ to a magician'] },
  corporate: { name: 'Corporate event', emoji: '💼', extras: ['Branded decor and AV', 'Invitations and RSVP tracking'] },
  shower: { name: 'Shower', emoji: '🍼', extras: ['Games, favors and a dessert table', 'Invitations and a gift table'] },
  holiday: { name: 'Holiday party', emoji: '🎄', extras: ['Seasonal decor and lighting', 'Catering, bar and music'] },
  milestone: { name: 'Milestone', emoji: '🎓', extras: ['A photo wall and a slideshow', 'Speeches, toasts and a timeline'] },
  launch: { name: 'Product launch', emoji: '🚀', extras: ['Staging, AV and a press list', 'Guest check-in and swag'] },
};
const PACKAGES = {
  small: { name: 'Spark', price: 'from $950', weeks: 4, base: ['Planning call and a party plan', 'Vendor booking', 'Two hours of coordination on the day'] },
  medium: { name: 'Pop', price: 'from $2,200', weeks: 6, base: ['Venue search and booking', 'Vendors, decor and a run of show', 'A coordinator for the whole party'] },
  large: { name: 'Showstopper', price: 'from $4,800', weeks: 10, base: ['Venue, catering and entertainment', 'Full design and production', 'An on-site team of three'] },
  huge: { name: 'Showstopper', price: 'from $8,500', weeks: 14, base: ['Venue, catering and entertainment', 'Full design, staging and AV', 'An on-site team of five or more'] },
};

const chips = document.querySelector('[data-event-chips]');
if (chips) chips.innerHTML = Object.entries(EVENTS).map(([key, event], i) =>
  `<label class="chip"><input type="radio" name="event" value="${key}"${i === 0 ? ' checked' : ''}> ${event.emoji} ${event.name}</label>`).join('');
const occasion = document.querySelector('[data-quote-occasion]');
if (occasion) occasion.innerHTML = Object.values(EVENTS).map(event => `<option>${event.name}</option>`).join('');

const picker = document.querySelector('[data-picker]');
function recommend() {
  const data = new FormData(picker);
  const event = EVENTS[data.get('event')];
  const pack = PACKAGES[data.get('size')];
  const timeline = [
    [`${pack.weeks} weeks out`, 'Planning call, budget and a first plan'],
    [`${Math.max(Math.round(pack.weeks / 2), 2)} weeks out`, 'Venue and vendors booked, invitations sent'],
    ['1 week out', 'Final numbers, run of show and a walk-through'],
    ['Party day', 'We set up, run it and pack it all away'],
  ];
  picker.querySelector('[data-recommendation]').innerHTML = `
    <div class="rec-head"><span class="rec-emoji">${event.emoji}</span><div><p class="rec-label">We recommend</p><h3>${pack.name} <span>${pack.price}</span></h3></div></div>
    <div class="rec-grid">
      <div><h4>What's included</h4><ul>${[...pack.base, ...event.extras].map(item => `<li>${item}</li>`).join('')}</ul></div>
      <div><h4>Your timeline</h4><ol class="timeline">${timeline.map(([when, what]) => `<li><strong>${when}</strong> ${what}</li>`).join('')}</ol></div>
    </div>
    <a class="button" href="#quote" data-pick>Get a quote for this</a>`;
  picker.querySelector('[data-pick]').addEventListener('click', () => {
    if (occasion) occasion.value = event.name;
    const packSelect = document.querySelector('[data-quote-package]');
    if (packSelect) packSelect.value = pack.name;
  });
}
picker?.addEventListener('change', recommend);
if (picker) recommend();

// Quote form: connect it to your email or CRM
document.querySelector('[data-quote-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(event.target).get('name');
  document.querySelector('[data-quote-note]').textContent = `Yay! Thanks, ${name}. Your plan and quote are on the way within 48 hours.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
