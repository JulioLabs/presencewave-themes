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

// Readiness check: change the statements and stages to your own. A stage applies from its "from" score up.
const STATEMENTS = [
  'I know what I want less of in my work.',
  'I have a few ideas about what I\'d like to do instead.',
  'I\'ve talked to people who do that kind of work.',
  'I know which of my skills would carry over.',
  'I could manage a few months of change with money.',
  'The people close to me know I want a change.'
];
const STAGES = [
  { from: 6, name: 'Exploring', package: 'Explore', text: 'You know something has to change, and that\'s the right place to start. Next step: find out what you want more of, before choosing a direction.' },
  { from: 15, name: 'Getting ready', package: 'Full Change', text: 'You have ideas and some groundwork. Next step: test one or two directions with small experiments before you commit.' },
  { from: 24, name: 'Ready to move', package: 'Ready to Move', text: 'You know where you\'re going. Next step: tell your story well and plan your applications or a gradual switch.' }
];

const form = document.querySelector('[data-readiness]');
const scoreField = document.querySelector('[data-score-field]');
const packageSelect = document.querySelector('[data-package-select]');
if (form) {
  form.insertAdjacentHTML('beforeend', STATEMENTS.map((statement, index) => `<fieldset class="statement">
    <legend>${statement}</legend>
    <div class="scale">${[1, 2, 3, 4, 5].map(value => `<label class="dot"><input type="radio" name="s${index}" value="${value}"${value === 3 ? ' checked' : ''} aria-label="${value} of 5">${value}</label>`).join('')}</div>
  </fieldset>`).join(''));

  const render = () => {
    const score = [...new FormData(form).values()].reduce((sum, value) => sum + Number(value), 0);
    const stage = [...STAGES].reverse().find(item => score >= item.from);
    const max = STATEMENTS.length * 5;
    document.querySelector('[data-score]').innerHTML = `<p class="score-number">${score}<small> / ${max}</small></p>
      <div class="meter"><span style="width:${Math.round((score / max) * 100)}%"></span></div>
      <span class="stage-tag">${stage.name}</span>
      <h3>${stage.package} fits best</h3>
      <p>${stage.text}</p>
      <a class="button button-soft" href="#contact" data-choose="${stage.package}">Talk it through, free</a>`;
    form.dataset.summary = `${score} / ${max}, ${stage.name}`;
    if (scoreField) scoreField.value = form.dataset.summary;
  };
  form.addEventListener('change', render);
  render();
}

// Buttons with data-choose pick the package in the form
document.addEventListener('click', event => {
  const link = event.target.closest('[data-choose]');
  if (link && packageSelect) packageSelect.value = link.dataset.choose;
});

// Forms: connect them to your email or calendar tool
document.querySelectorAll('[data-contact-form]').forEach(contact => contact.addEventListener('submit', event => {
  event.preventDefault();
  contact.querySelector('[data-contact-note]').textContent = `Thanks, ${new FormData(contact).get('name')}! ${contact.dataset.contactForm}`;
  contact.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
