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

// Free lesson picker: one entry per goal. "id" is sent with the sign-up form, so your email tool
// can start each subscriber on the right free lesson (for example with a tag per id).
const LESSONS = [
  { id: 'first-loaf', goal: 'I\'ve never baked bread', title: 'Five days to your first great loaf',
    text: 'A gentle start with commercial yeast, so you can learn the feel of dough before sourdough.',
    points: ['What "kneading enough" looks like', 'The poke test for proofing', 'Baking in a regular oven'], meta: '5 emails · 10 minutes a day', button: 'Start the free course' },
  { id: 'flat-loaves', goal: 'My loaves come out flat', title: 'The shaping lesson',
    text: 'Most flat loaves are a shaping and timing problem. This lesson fixes both, with a slow-motion video.',
    points: ['Building surface tension', 'Reading over-proofed dough', 'A simple banneton swap'], meta: '1 video · 14 minutes', button: 'Send me the shaping lesson' },
  { id: 'starter', goal: 'My sourdough starter is sad', title: 'Starter rescue guide',
    text: 'Smells odd, no bubbles, or a gray layer on top? Here\'s what each sign means and what to do today.',
    points: ['Feeding ratios that work', 'Where to keep it in winter', 'When to start over'], meta: '1 guide · 8 minutes', button: 'Send me the rescue guide' },
  { id: 'busy', goal: 'I don\'t have time', title: 'Bread around a work week',
    text: 'Three schedules that fit a nine-to-five, with the fridge doing most of the waiting for you.',
    points: ['Mix in 10 minutes before work', 'Overnight cold proof', 'Bake before breakfast'], meta: '1 printable · 5 minutes', button: 'Send me the schedules' }
];

const goals = document.querySelector('[data-goals]');
if (goals) {
  let current = 0;
  goals.innerHTML = LESSONS.map((lesson, index) => `<button type="button" class="goal" role="radio" aria-checked="${index === current}" data-index="${index}">${lesson.goal}</button>`).join('');

  const render = () => {
    const lesson = LESSONS[current];
    document.querySelector('[data-lesson-title]').textContent = lesson.title;
    document.querySelector('[data-lesson-text]').textContent = lesson.text;
    document.querySelector('[data-lesson-points]').innerHTML = lesson.points.map(point => `<li>${point}</li>`).join('');
    document.querySelector('[data-lesson-meta]').textContent = lesson.meta;
    goals.querySelectorAll('.goal').forEach((button, index) => button.setAttribute('aria-checked', index === current));
  };

  goals.addEventListener('click', event => {
    const button = event.target.closest('.goal');
    if (!button) return;
    current = Number(button.dataset.index);
    render();
  });

  // "Send me this lesson" carries the choice into the sign-up form
  document.querySelector('[data-lesson-go]')?.addEventListener('click', () => {
    const lesson = LESSONS[current];
    document.querySelector('[data-lesson-field]').value = lesson.id;
    document.querySelector('.signup-title').firstChild.textContent = `${lesson.title} `;
    document.querySelector('[data-signup-button]').textContent = lesson.button;
    setTimeout(() => document.querySelector('#su-email')?.focus({ preventScroll: true }), 500);
  });
  render();
}

// Sign-up form: connect it to your email tool (send the "lesson" field as a tag)
document.querySelector('[data-signup]')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.target);
  const lesson = LESSONS.find(item => item.id === data.get('lesson')) || LESSONS[0];
  document.querySelector('[data-signup-note]').textContent = `You're in! Check your inbox for "${lesson.title}".`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
