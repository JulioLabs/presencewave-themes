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

// Reading and math check: what a child can do now → the group to start in.
// Change the statements and groups to match your own programs.
const SKILLS = {
  reading: ['Knows most letter sounds', 'Reads short words like "cat" and "sun"', 'Reads a short book on their own', 'Tells you what a story was about'],
  math: ['Counts to 20 and back', 'Adds and subtracts within 10', 'Knows facts to 20 without fingers', 'Solves simple word problems']
};
const GROUPS = {
  reading: [
    { name: 'Sprouts', stars: 1, text: 'Letter sounds and first words, with songs, games and lots of praise.' },
    { name: 'Buds', stars: 2, text: 'Blending sounds into words and reading first little books together.' },
    { name: 'Blooms', stars: 3, text: 'Fluent reading, new words and talking about what we read.' }
  ],
  math: [
    { name: 'Counters', stars: 1, text: 'Counting, shapes and number games with blocks and beads.' },
    { name: 'Builders', stars: 2, text: 'Adding and subtracting with pictures, then without.' },
    { name: 'Problem Solvers', stars: 3, text: 'Quick facts, place value and word problems that make sense.' }
  ]
};

const check = document.querySelector('[data-check]');
if (check) {
  const list = check.querySelector('[data-skills]');
  const result = document.querySelector('[data-result]');
  const subject = () => check.querySelector('[name="subject"]:checked').value;
  const renderSkills = () => {
    list.innerHTML = SKILLS[subject()].map((skill, index) =>
      `<label class="can-do"><input type="checkbox" name="skill" value="${index}">${skill}</label>`).join('');
  };
  const render = () => {
    const yes = check.querySelectorAll('[name="skill"]:checked').length;
    const group = GROUPS[subject()][yes <= 1 ? 0 : yes <= 3 ? 1 : 2];
    result.querySelector('[data-stars]').textContent = '★'.repeat(group.stars) + '☆'.repeat(3 - group.stars);
    result.querySelector('[data-group]').textContent = group.name;
    result.querySelector('[data-text]').textContent = group.text;
    const link = result.querySelector('[data-book]');
    link.href = `#visit`;
    link.dataset.group = `${group.name} (${subject() === 'reading' ? 'reading' : 'math'})`;
  };
  check.addEventListener('change', event => {
    if (event.target.name === 'subject') renderSkills();
    render();
  });
  result.querySelector('[data-book]').addEventListener('click', event => {
    const field = document.querySelector('#visit-group');
    if (field) field.value = event.currentTarget.dataset.group;
  });
  renderSkills();
  render();
}

// Visit form: connect it to your email or booking tool
document.querySelector('[data-visit-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('[data-visit-note]').textContent = `Thank you, ${data.get('name')}! We'll call to pick a time for your free visit.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
