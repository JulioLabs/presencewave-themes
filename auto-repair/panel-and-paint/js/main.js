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

// Claim guide: change these to your own advice, damage areas and typical repair times.
// Each area adds days in the shop; the total is shown as a range.
const AREAS = [
  { id: 'front', label: 'Front end', days: 3 },
  { id: 'rear', label: 'Rear end', days: 3 },
  { id: 'side', label: 'Doors or side', days: 2 },
  { id: 'roof', label: 'Roof or hail', days: 2 },
  { id: 'glass', label: 'Glass', days: 1 },
  { id: 'airbags', label: 'Airbags went off', days: 5 }
];
const BASE_DAYS = 1;          // checking in, the estimate and the final check
const TOW_DAYS = 1;           // extra for a car that can't be driven (towing and teardown)
const STEPS = {
  mine: ['Report the accident to your insurer and get a claim number.', 'Tell them you choose Harbor Collision; you don\'t need their shop.'],
  theirs: ['Get the other driver\'s name, insurer and policy number.', 'Open a claim with their insurer and ask for your claim number.'],
  self: ['Skip the claim if the damage costs less than your deductible.', 'Book a free estimate and we\'ll suggest ways to keep it affordable.']
};
const BRING = {
  mine: ['Claim number', 'Your insurance card'],
  theirs: ['Claim number', 'Other driver\'s details', 'Police report number'],
  self: ['Photos of the damage']
};

const guide = document.querySelector('[data-guide]');
if (guide) {
  guide.querySelector('[data-areas]').innerHTML = AREAS.map((area, index) =>
    `<label class="area"><input type="checkbox" name="area" value="${area.id}"${index === 1 ? ' checked' : ''}><span>${area.label}</span></label>`).join('');

  const render = () => {
    const data = new FormData(guide);
    const payer = data.get('payer');
    const drivable = data.get('drivable') === 'yes';
    const areas = AREAS.filter(area => data.getAll('area').includes(area.id));
    const days = BASE_DAYS + areas.reduce((sum, area) => sum + area.days, 0) + (drivable ? 0 : TOW_DAYS);
    const high = Math.ceil(days * 1.6);
    const steps = [
      ...(drivable ? ['Take photos of every damaged side and drive in for a free estimate.'] : ['Call us for a tow; we\'ll take the car straight to the shop.']),
      ...STEPS[payer],
      areas.some(area => area.id === 'airbags') ? 'Don\'t drive it, even if it starts: airbag sensors and seatbelts must be checked first.' : 'We order parts the day your repair is approved and send you photo updates.'
    ];
    const bring = [...BRING[payer], 'Driver\'s license', 'Keys (all of them)'];
    document.querySelector('[data-days]').textContent = areas.length ? `${days}–${high} days in the shop` : 'Pick where the damage is';
    document.querySelector('[data-steps]').innerHTML = steps.map(step => `<li>${step}</li>`).join('');
    document.querySelector('[data-bring]').innerHTML = bring.map(item => `<li>${item}</li>`).join('');
    const payerText = { mine: 'my insurance', theirs: 'the other driver\'s insurance', self: 'paying myself' }[payer];
    sessionStorage.setItem('claimSummary', `Damage: ${areas.map(area => area.label.toLowerCase()).join(', ') || 'not sure'}. ${drivable ? 'Drivable' : 'Needs a tow'}. Paying: ${payerText}.`);
  };
  guide.addEventListener('change', render);
  render();
}

// Carry the guide's answers into the estimate form on the contact page
const notes = document.querySelector('[data-guide-notes]');
if (notes && sessionStorage.getItem('claimSummary')) notes.value = sessionStorage.getItem('claimSummary');

// Forms: connect them to your email, CRM or estimating software
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${data.get('name')}! We'll reply with a first estimate within a few hours.`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
