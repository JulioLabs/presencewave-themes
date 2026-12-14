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

// Programs: replace these with your own. "grades" lists the grade bands a program serves
// (k-2, 3-5, 6-8, 9-12); "goals" is any of catch-up, keep-up, get-ahead and test-prep.
// "featured: true" puts a program on the home page.
const PROGRAMS = [
  { title: 'Math Foundations', subject: 'Math', grades: ['k-2', '3-5'], goals: ['catch-up', 'keep-up'], format: 'Small group, up to 4', schedule: 'Twice a week, 50 minutes', price: 240, featured: true, blurb: 'Number sense, facts and word problems, with games that make practice stick.' },
  { title: 'Reading Ready', subject: 'Reading', grades: ['k-2'], goals: ['catch-up', 'keep-up', 'get-ahead'], format: 'Small group, up to 3', schedule: 'Twice a week, 45 minutes', price: 220, featured: true, blurb: 'Phonics, fluency and a love of books for early readers.' },
  { title: 'Middle School Math', subject: 'Math', grades: ['6-8'], goals: ['catch-up', 'keep-up', 'get-ahead'], format: 'Small group, up to 4', schedule: 'Twice a week, 60 minutes', price: 280, featured: true, blurb: 'Fractions to pre-algebra, matched to what the class is covering this week.' },
  { title: 'Writing Workshop', subject: 'Reading', grades: ['3-5', '6-8'], goals: ['keep-up', 'get-ahead'], format: 'Small group, up to 5', schedule: 'Once a week, 75 minutes', price: 180, blurb: 'Paragraphs, essays and stories, with feedback on every draft.' },
  { title: 'Algebra and Geometry', subject: 'Math', grades: ['9-12'], goals: ['catch-up', 'keep-up'], format: 'One to one', schedule: 'Once or twice a week, 60 minutes', price: 75, unit: 'session', blurb: 'Algebra I and II, geometry and precalculus with a tutor who knows the course.' },
  { title: 'Science Lab Help', subject: 'Science', grades: ['6-8', '9-12'], goals: ['catch-up', 'keep-up'], format: 'One to one or pairs', schedule: 'Once a week, 60 minutes', price: 70, unit: 'session', blurb: 'Biology, chemistry and physics: homework, lab reports and test review.' },
  { title: 'SAT and ACT Prep', subject: 'Test prep', grades: ['9-12'], goals: ['test-prep'], format: 'Small group, up to 6', schedule: '8 weeks, twice a week', price: 899, unit: 'course', blurb: 'Practice tests, strategy and review of every section, with a score report after each test.' },
  { title: 'Study Skills Bootcamp', subject: 'Study skills', grades: ['6-8', '9-12'], goals: ['keep-up', 'get-ahead'], format: 'Small group, up to 8', schedule: '4 Saturdays, 2 hours', price: 260, unit: 'course', blurb: 'Planners, note-taking and test prep habits that carry into every class.' },
  { title: 'Homework Club', subject: 'Study skills', grades: ['3-5', '6-8'], goals: ['keep-up'], format: 'Drop-in, tutor on hand', schedule: 'Mon–Thu, 3:30–5:30 pm', price: 160, blurb: 'A calm table, a tutor to ask and homework done before dinner.' }
];

const GRADES = { 'k-2': 'K–2', '3-5': '3–5', '6-8': '6–8', '9-12': '9–12' };
const SUBJECT_CLASS = subject => `subject-${subject.toLowerCase().replace(/\s+/g, '-')}`;
const price = program => `$${program.price}<small> / ${program.unit || 'month'}</small>`;

function card(program) {
  return `<article class="program-card ${SUBJECT_CLASS(program.subject)}">
    <p class="program-tags"><span class="tag">${program.subject}</span><span class="tag tag-grade">Grades ${program.grades.map(grade => GRADES[grade]).join(', ')}</span></p>
    <h3>${program.title}</h3>
    <p>${program.blurb}</p>
    <p class="program-meta">${program.format} · ${program.schedule}</p>
    <div class="program-foot"><strong>${price(program)}</strong><a class="button button-small" href="index.html#assessment">Free assessment</a></div>
  </article>`;
}

// Home page: featured programs
const featured = document.querySelector('[data-featured]');
if (featured) featured.innerHTML = PROGRAMS.filter(program => program.featured).map(card).join('');

// Programs page: the program finder. programs.html?grade=9-12&goal=test-prep opens it filtered.
const finder = document.querySelector('[data-finder]');
if (finder) {
  const results = document.querySelector('[data-results]');
  const count = document.querySelector('[data-count]');
  const subjects = ['All', ...new Set(PROGRAMS.map(program => program.subject))];
  finder.querySelector('[data-subjects]').innerHTML = subjects.map((subject, index) =>
    `<label class="chip"><input type="radio" name="subject" value="${subject}"${index ? '' : ' checked'}><span>${subject}</span></label>`).join('');
  const params = new URLSearchParams(location.search);
  ['grade', 'goal'].forEach(name => { if (params.get(name)) finder.querySelector(`[name="${name}"]`).value = params.get(name); });

  const render = () => {
    const subject = finder.querySelector('[name="subject"]:checked').value;
    const grade = finder.querySelector('[name="grade"]').value;
    const goal = finder.querySelector('[name="goal"]').value;
    const matches = PROGRAMS.filter(program =>
      (subject === 'All' || program.subject === subject) &&
      (!grade || program.grades.includes(grade)) &&
      (!goal || program.goals.includes(goal)));
    results.innerHTML = matches.length ? matches.map(card).join('')
      : '<p class="empty">No program matches all of that yet. Book a free assessment and we\'ll build a plan for your child.</p>';
    count.textContent = `${matches.length} program${matches.length === 1 ? '' : 's'}`;
  };
  finder.addEventListener('input', render);
  finder.addEventListener('change', render);
  finder.addEventListener('reset', () => setTimeout(render));
  render();
}

// Forms: connect them to your email, CRM or booking tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${data.get('name')}! We'll call you within one school day.`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
