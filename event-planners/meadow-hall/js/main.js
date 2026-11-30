// Mobile navigation
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.primary-nav');
menuToggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', open);
});

// Capacity finder: replace with your own spaces and capacities per kind of gathering.
const SPACES = [
  { name: 'The Barn', seated: 250, ceremony: 260, standing: 320, note: 'Long tables under the beams' },
  { name: 'Oak Lawn', seated: 200, ceremony: 300, standing: 300, note: 'Under the oaks, with a tent for dinners' },
  { name: 'Walled Garden', seated: 90, ceremony: 140, standing: 180, note: 'Roses, fruit trees and golden-hour light' },
  { name: 'Hay Loft', seated: 60, ceremony: 80, standing: 120, note: 'Festoon lights and a dance floor' },
];
const STYLE_NAMES = { seated: 'seated dinner', ceremony: 'ceremony', standing: 'cocktail party' };

const results = document.querySelector('[data-space-results]');
function findSpaces(form) {
  const data = new FormData(form);
  const guests = Math.max(Number(data.get('guests')) || 0, 1);
  const style = data.get('style');
  results.innerHTML = SPACES.map(space => {
    const capacity = space[style];
    const fill = guests / capacity;
    const state = fill > 1 ? 'no' : fill > 0.85 ? 'snug' : fill < 0.3 ? 'roomy' : 'yes';
    const label = { no: 'Too small', snug: 'A cosy fit', roomy: 'Lots of room', yes: 'A great fit' }[state];
    const action = state === 'no' ? '' : `<a class="text-link" href="visit.html?${new URLSearchParams({ space: space.name, guests, style })}">Tour this space →</a>`;
    return `<li class="space-result is-${state}"><div><h3>${space.name}</h3><p>${space.note}. Up to ${capacity} for a ${STYLE_NAMES[style]}.</p></div>
      <div class="result-side"><span class="fit">${label}</span><span class="bar"><span style="width:${Math.min(fill, 1) * 100}%"></span></span>${action}</div></li>`;
  }).join('');
}
const capacityForm = document.querySelector('[data-capacity-form]');
capacityForm?.addEventListener('submit', event => { event.preventDefault(); findSpaces(event.target); });
if (capacityForm) findSpaces(capacityForm);

// Visit page: carry the chosen space over, and start tours from tomorrow
const params = new URLSearchParams(location.search);
const tourDate = document.querySelector('[data-tour-date]');
if (tourDate) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tourDate.min = tomorrow.toISOString().slice(0, 10);
}
if (params.get('space')) {
  const note = document.querySelector('[data-carry-note]');
  if (note) {
    note.hidden = false;
    note.textContent = `Touring ${params.get('space')} for ${params.get('guests')} guests (${STYLE_NAMES[params.get('style')] || 'event'}).`;
  }
  const guests = document.querySelector('[data-visit-guests]');
  if (guests) guests.value = params.get('guests');
}

// Tour form: connect it to your email or booking system
document.querySelector('[data-visit-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const names = new FormData(event.target).get('names');
  document.querySelector('[data-visit-note]').textContent = `Thank you, ${names}! We'll confirm your tour within a day.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
