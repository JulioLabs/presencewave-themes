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

// Foster match: the kinds of foster you need. Change the text to fit your rescue.
const FOSTERS = {
  sleepover: { name: 'Weekend sleepover', why: 'A dog gets a break from boarding and we learn how they act in a home.', bring: ['Friday to Sunday', 'We drop off and pick up', 'Great first step'] },
  kittens: { name: 'Kitten foster', why: 'Young kittens need feeding and play several times a day.', bring: ['A spare room or bathroom', '4–8 weeks', 'Litter, food and toys from us'] },
  cat: { name: 'Adult cat foster', why: 'Grown cats are happy alone during the day and great with a quiet home.', bring: ['Any size home', 'Until adopted, about 6 weeks', 'Food and litter from us'] },
  puppy: { name: 'Puppy foster', why: 'Puppies need a yard, lots of company and potty training.', bring: ['A fenced yard', '3–6 weeks', 'Crate, pads and food from us'] },
  senior: { name: 'Senior dog foster', why: 'Older dogs are calm, house-trained and fine in an apartment.', bring: ['Short walks', 'Until adopted', 'Meds and vet visits paid'] }
};

const answers = { home: 'apartment', time: 'evenings', pets: 'none', length: 'weeks' };
const result = document.querySelector('[data-result]');

const matchFor = a => {
  if (a.length === 'weekend') return 'sleepover';
  if (a.pets === 'cats') return a.time === 'day' ? 'kittens' : 'cat';
  if (a.pets === 'none' && a.home === 'apartment') return a.time === 'day' ? 'kittens' : 'cat';
  if (a.home === 'yard' && a.time === 'day') return 'puppy';
  return 'senior';
};

const render = () => {
  if (!result) return;
  const foster = FOSTERS[matchFor(answers)];
  result.innerHTML = `<p class="result-tag">Your match</p>
    <h3>${foster.name}</h3>
    <p>${foster.why}</p>
    <ul>${foster.bring.map(item => `<li>${item}</li>`).join('')}</ul>
    <a class="button button-peach" href="#foster" data-use-match>Apply with this match</a>`;
};

document.querySelector('[data-questions]')?.addEventListener('click', event => {
  const button = event.target.closest('[data-a]');
  if (!button) return;
  const group = button.closest('[data-q]');
  group.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
  answers[group.dataset.q] = button.dataset.a;
  render();
});
document.addEventListener('click', event => {
  if (!event.target.closest('[data-use-match]')) return;
  const field = document.querySelector('[data-match-field]');
  if (field) field.value = FOSTERS[matchFor(answers)].name;
});
render();

// Forms: connect them to your email or adoption tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(form).get('name');
  form.querySelector('[data-contact-note]').textContent = `${name ? `Thanks, ${name}! ` : 'Thanks! '}${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
