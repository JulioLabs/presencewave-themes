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

// Programs: change these to your own. "price" is the whole program; "sessions" and "weeks" its length.
const PROGRAMS = [
  { id: 'first90', name: 'First 90 Days', for: 'New managers', format: 'solo', sessions: 6, weeks: 12, price: 1800,
    points: ['Your first team meetings and one-to-ones', 'Feedback and expectations', 'A 90-day plan you share with your manager'] },
  { id: 'circle', name: 'Manager Circle', for: 'New managers', format: 'group', sessions: 6, weeks: 6, price: 690,
    points: ['Six managers, six weekly sessions', 'One topic a week, practised together', 'A group to keep talking to after'] },
  { id: 'steady', name: 'Steady Leader', for: 'Experienced leaders', format: 'solo', sessions: 12, weeks: 24, price: 3600,
    points: ['Managing managers and bigger teams', 'Hard conversations, prepared and practised', 'A feedback check with your team'] },
  { id: 'focus', name: 'Focus Sprint', for: 'Any manager', format: 'solo', sessions: 4, weeks: 8, price: 1100,
    points: ['Your calendar, meetings and priorities', 'What to stop, hand off or keep', 'A weekly routine that sticks'] },
  { id: 'founder', name: 'Founder to Leader', for: 'Founders and owners', format: 'solo', sessions: 10, weeks: 20, price: 3200,
    points: ['From doing everything to leading people', 'Hiring and your first managers', 'Your role as the business grows'] },
  { id: 'next', name: 'Next Step', for: 'Any manager', format: 'solo', sessions: 5, weeks: 10, price: 1400,
    points: ['Where you want to be in two years', 'The case for a promotion or a change', 'Conversations with your manager'] }
];

// Which program each answer leads to: format first, then goal, then role
const pick = ({ role, goal, format }) => {
  if (format === 'group') return 'circle';
  if (goal === 'time') return 'focus';
  if (goal === 'next') return 'next';
  if (role === 'founder') return 'founder';
  if (role === 'lead') return 'steady';
  return 'first90';
};

const money = value => `$${value.toLocaleString('en-US')}`;
const byId = id => PROGRAMS.find(program => program.id === id);
const programCard = program => `<article class="program">
  <p class="program-meta">${program.for} · ${program.format === 'group' ? 'Small group' : 'One-to-one'}</p>
  <h3>${program.name}</h3>
  <p class="program-price">${money(program.price)} <small>${program.sessions} sessions over ${program.weeks} weeks</small></p>
  <ul>${program.points.map(point => `<li>${point}</li>`).join('')}</ul>
  <a class="button" href="#call" data-choose="${program.id}">Book a free call</a>
</article>`;

const programSelect = document.querySelector('[data-program-select]');
if (programSelect) {
  programSelect.innerHTML = PROGRAMS.map(program => `<option value="${program.id}">${program.name}</option>`).join('') + '<option value="unsure" selected>Not sure yet</option>';
  const wanted = new URLSearchParams(location.search).get('program');
  if (wanted) programSelect.value = wanted;
}

const finder = document.querySelector('[data-finder]');
if (finder) {
  const render = () => {
    const program = byId(pick(Object.fromEntries(new FormData(finder))));
    document.querySelector('[data-result]').innerHTML = `<p class="result-tag">Your best fit</p>
      <h3>${program.name}</h3>
      <dl class="result-facts"><div><dt>Sessions</dt><dd>${program.sessions}</dd></div><div><dt>Runs for</dt><dd>${program.weeks} weeks</dd></div><div><dt>Price</dt><dd>${money(program.price)}</dd></div></dl>
      <ul>${program.points.map(point => `<li>${point}</li>`).join('')}</ul>
      <a class="button button-amber" href="#call" data-choose="${program.id}">Book a free call about this</a>`;
  };
  finder.addEventListener('change', render);
  render();
}

const list = document.querySelector('[data-program-list]');
if (list) list.innerHTML = PROGRAMS.map(programCard).join('');

// "Book a free call" picks the program in the form
document.addEventListener('click', event => {
  const link = event.target.closest('[data-choose]');
  if (link && programSelect) programSelect.value = link.dataset.choose;
});

// Forms: connect them to your email, CRM or calendar tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${new FormData(form).get('name')}! ${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
