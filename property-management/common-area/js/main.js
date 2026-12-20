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

// Who handles it: set this up from your community's governing documents.
// "who" is owner, association or city; "zone" is the part of the drawing to light up, and "at" where it is (0 left to 1 right).
const WHO = { owner: 'The homeowner', association: 'The association', city: 'The city' };
const THINGS = [
  { label: 'Roof', who: 'owner', zone: 'roof', at: 0, why: 'Your roof is part of your home. Repairs in the same color and material need no approval; a new color or solar panels need a short form first.', next: 'Ask about approval' },
  { label: 'Sidewalk', who: 'association', zone: 'walk', at: 0.3, why: 'Walks inside the community are common area. Report cracks and raised edges so nobody trips.', next: 'Report it' },
  { label: 'Street and potholes', who: 'city', zone: 'street', at: 0.5, why: 'Public streets belong to the city, along with their signs and lights. We can tell you who to call, and we follow up on big ones.', next: 'Get the city contact' },
  { label: 'Street trees', who: 'association', zone: 'tree', at: 0.4, why: 'Trees along the walks are trimmed on a schedule. Trees in your own yard are yours.', next: 'Report a branch' },
  { label: 'Pool and clubhouse', who: 'association', zone: 'pool', at: 0.6, why: 'Paid for by dues, kept up by contract, checked twice a week in season.', next: 'Report a problem' },
  { label: 'Fence between homes', who: 'owner', zone: 'fence', at: 1, why: 'Neighbors usually share the cost of a fence on the line. Talk first; we can explain what the rules say.', next: 'Ask about the rules' },
  { label: 'Water pipe to your home', who: 'owner', zone: 'pipe', at: 0.1, why: 'From the meter to your home, the pipe is yours. From the meter to the street, it is the water company.', next: 'Not sure? Ask us' }
];
const GUIDE_PHONE = 'tel:+15550124410';

const guide = document.querySelector('[data-guide]');
if (guide) {
  const map = document.querySelector('[data-map]');
  guide.querySelector('[data-things]').innerHTML = THINGS.map((thing, index) =>
    `<label><input type="radio" name="thing" value="${index}"${index === 0 ? ' checked' : ''}>${thing.label}</label>`).join('');
  const show = index => {
    const thing = THINGS[index];
    const answer = document.querySelector('[data-answer]');
    answer.className = `answer ${thing.who}`;
    answer.innerHTML = `<h2>${WHO[thing.who]}.</h2><p>${thing.why}</p><a href="${GUIDE_PHONE}">${thing.next}: (555) 012-4410</a>`;
    map.classList.add('active');
    map.querySelectorAll('[data-zone]').forEach(zone => zone.classList.toggle('on', zone.dataset.zone === thing.zone));
    // On phones the drawing is wider than the screen: slide it to the right part
    const svg = map.querySelector('svg');
    svg.style.marginLeft = `${-thing.at * Math.max(svg.getBoundingClientRect().width - map.clientWidth, 0)}px`;
  };
  guide.addEventListener('change', event => show(Number(event.target.value)));
  show(0);
}

// Forms: connect them to your email, CRM or property management software
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${new FormData(form).get('name')}! ${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
