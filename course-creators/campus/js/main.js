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

// Course catalog: replace these with your own courses. "format" is self-paced, live or free;
// "level" is beginner, intermediate or all; "url" is the course's sales or checkout page.
// "featured: true" puts a course on the home page.
const COURSES = [
  { title: 'Drawing for Absolute Beginners', topic: 'Drawing', level: 'beginner', format: 'self-paced', lessons: 24, hours: 6, price: 79, color: 'blue', featured: true, url: '#', blurb: 'Lines, shapes and shading, from the very first mark to a finished still life.' },
  { title: 'Watercolor Basics', topic: 'Painting', level: 'beginner', format: 'self-paced', lessons: 30, hours: 8, price: 99, color: 'apricot', featured: true, url: '#', blurb: 'Washes, layering and color mixing with a small, affordable kit.' },
  { title: 'Five-Day Sketchbook Challenge', topic: 'Drawing', level: 'all', format: 'free', lessons: 5, hours: 1, price: 0, color: 'sage', featured: true, url: '#', blurb: 'One short prompt a day by email to start a drawing habit.' },
  { title: 'Portraits in Pencil', topic: 'Drawing', level: 'intermediate', format: 'self-paced', lessons: 20, hours: 7, price: 119, color: 'blue', url: '#', blurb: 'Proportions, likeness and light on faces, step by step.' },
  { title: 'Loose Landscapes', topic: 'Painting', level: 'intermediate', format: 'live', lessons: 8, hours: 12, price: 249, color: 'apricot', url: '#', blurb: 'Four weeks of live paint-alongs with feedback on your homework.' },
  { title: 'Hand Lettering 101', topic: 'Lettering', level: 'beginner', format: 'self-paced', lessons: 18, hours: 4, price: 59, color: 'sage', url: '#', blurb: 'Brush pens, basic strokes and your first lettered quote.' },
  { title: 'Phone Photography for Makers', topic: 'Photography', level: 'all', format: 'self-paced', lessons: 16, hours: 3, price: 49, color: 'blue', url: '#', blurb: 'Light, backgrounds and editing for photos of the things you make.' },
  { title: 'Color Theory Live Lab', topic: 'Painting', level: 'all', format: 'live', lessons: 6, hours: 9, price: 189, color: 'apricot', url: '#', blurb: 'Six live sessions on palettes, harmony and mixing with confidence.' },
  { title: 'Ink and Wash Journaling', topic: 'Lettering', level: 'intermediate', format: 'self-paced', lessons: 14, hours: 4, price: 69, color: 'sage', url: '#', blurb: 'Pen sketches with a little watercolor for everyday journals.' }
];

const LEVELS = { beginner: 'Beginner', intermediate: 'Intermediate', all: 'All levels' };
const FORMATS = { 'self-paced': 'Self-paced', live: 'Live', free: 'Free' };
const price = course => course.price ? `$${course.price}` : 'Free';

function card(course) {
  return `<article class="course-card">
    <div class="course-art course-art-${course.color}" aria-hidden="true"><span>${course.topic}</span></div>
    <div class="course-body">
      <p class="course-tags"><span class="tag tag-${course.format}">${FORMATS[course.format]}</span><span>${LEVELS[course.level]}</span></p>
      <h3>${course.title}</h3>
      <p>${course.blurb}</p>
      <p class="course-meta">${course.lessons} lessons · ${course.hours} h</p>
      <div class="course-foot"><strong>${price(course)}</strong><a class="button button-small" href="${course.url}">${course.price ? 'View course' : 'Start free'}</a></div>
    </div>
  </article>`;
}

// Home page: featured courses
const featured = document.querySelector('[data-featured]');
if (featured) featured.innerHTML = COURSES.filter(course => course.featured).map(card).join('');

// Courses page: the course finder
const finder = document.querySelector('[data-finder]');
if (finder) {
  const results = document.querySelector('[data-results]');
  const count = document.querySelector('[data-count]');
  const topics = ['All', ...new Set(COURSES.map(course => course.topic))];
  const topicBox = finder.querySelector('[data-topics]');
  topicBox.innerHTML = topics.map((topic, index) => `<label class="chip"><input type="radio" name="topic" value="${topic}"${index ? '' : ' checked'}><span>${topic}</span></label>`).join('');
  const params = new URLSearchParams(location.search);
  if (params.get('format')) finder.querySelector('[name="format"]').value = params.get('format');

  const render = () => {
    const topic = finder.querySelector('[name="topic"]:checked').value;
    const level = finder.querySelector('[name="level"]').value;
    const format = finder.querySelector('[name="format"]').value;
    const query = finder.querySelector('[name="q"]').value.trim().toLowerCase();
    const matches = COURSES.filter(course =>
      (topic === 'All' || course.topic === topic) &&
      (!level || course.level === level || course.level === 'all') &&
      (!format || course.format === format) &&
      (!query || `${course.title} ${course.blurb} ${course.topic}`.toLowerCase().includes(query)));
    results.innerHTML = matches.length ? matches.map(card).join('') : '<p class="empty">No course matches yet. Try fewer filters, or ask us what to take first.</p>';
    count.textContent = `${matches.length} course${matches.length === 1 ? '' : 's'}`;
  };
  finder.addEventListener('input', render);
  finder.addEventListener('change', render);
  finder.addEventListener('reset', () => setTimeout(render));
  render();
}

// Contact form: connect it to your email or help desk
document.querySelector('[data-contact-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('[data-contact-note]').textContent = `Thanks, ${data.get('name')}! We'll reply within a day.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
