// Mobile navigation
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.primary-nav');
menuToggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', open);
});

// Headshot quote: change these to your own prices. Price per person drops for bigger groups.
const PER_PERSON = [
  { upTo: 1, price: 295 },
  { upTo: 9, price: 185 },
  { upTo: 24, price: 135 },
  { upTo: 49, price: 110 },
  { upTo: Infinity, price: 95 }
];
const ON_SITE_FEE = 350; // setting up the portable studio at your office
const RETOUCH = { Natural: 0, Polished: 25, Magazine: 60 }; // extra per person
const money = value => '$' + Math.round(value).toLocaleString('en-US');

const quoteForm = document.querySelector('[data-quote-form]');
function estimate() {
  const data = new FormData(quoteForm);
  const people = Number(data.get('people'));
  const tier = PER_PERSON.find(t => people <= t.upTo);
  const onSite = data.get('setting') === 'Your office';
  const total = people * (tier.price + RETOUCH[data.get('retouch')]) + (onSite ? ON_SITE_FEE : 0);
  document.querySelector('[data-people-out]').textContent = people;
  document.querySelector('[data-estimate-total]').textContent = money(total);
  document.querySelector('[data-estimate-each]').textContent = people > 1 ? `about ${money(total / people)} a person` : 'for one person';
  return { people, setting: data.get('setting'), retouch: data.get('retouch'), estimate: money(total) };
}
if (quoteForm) {
  quoteForm.addEventListener('input', estimate);
  estimate();
  quoteForm.addEventListener('submit', event => {
    event.preventDefault();
    location.href = 'contact.html?' + new URLSearchParams(estimate());
  });
}

// Contact page: show the quote carried over from the packages page
const params = new URLSearchParams(location.search);
const summary = document.querySelector('[data-quote-summary]');
if (summary && params.get('estimate')) {
  const people = params.get('people');
  summary.hidden = false;
  summary.innerHTML = `Your quote: <strong>${people} ${people === '1' ? 'person' : 'people'}</strong>, ${params.get('setting').toLowerCase()}, ${params.get('retouch').toLowerCase()} retouching, about <strong>${params.get('estimate')}</strong>.`;
  const message = document.querySelector('[data-contact-message]');
  if (message) message.value = `Headshots for ${people} ${people === '1' ? 'person' : 'people'}, ${params.get('setting').toLowerCase()}, ${params.get('retouch').toLowerCase()} retouching (estimate ${params.get('estimate')}).`;
}

// Contact form: connect it to your email, CRM or booking tool
document.querySelector('[data-contact-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(event.target).get('name');
  document.querySelector('[data-contact-note]').textContent = `Thanks, ${name}! We'll confirm a time within one business day.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
