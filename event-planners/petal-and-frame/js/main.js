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

// Budget planner: typical shares of a wedding budget. Mark your own categories with ours: true.
const CATEGORIES = [
  { name: 'Venue', share: 0.30 },
  { name: 'Catering and drinks', share: 0.26, perGuest: true },
  { name: 'Photography', share: 0.11, ours: true },
  { name: 'Flowers and decor', share: 0.09, ours: true },
  { name: 'Music and entertainment', share: 0.07 },
  { name: 'Attire and beauty', share: 0.07 },
  { name: 'Stationery and favors', share: 0.03 },
  { name: 'Everything else', share: 0.07 },
];

const money = value => '$' + (Math.round(value / 50) * 50).toLocaleString('en-US');
const form = document.querySelector('[data-budget-form]');
const result = document.querySelector('[data-budget-result]');
function plan() {
  const data = new FormData(form);
  const budget = Math.max(Number(data.get('budget')) || 0, 0);
  const guests = Math.max(Number(data.get('guests')) || 1, 1);
  const ours = CATEGORIES.filter(c => c.ours).reduce((sum, c) => sum + c.share * budget, 0);
  result.innerHTML = `<ul class="split">${CATEGORIES.map(c => `
      <li class="${c.ours ? 'is-ours' : ''}">
        <div class="split-row"><span>${c.name}</span><strong>${money(c.share * budget)}</strong></div>
        <span class="split-bar"><span style="width:${c.share / 0.30 * 100}%"></span></span>
        ${c.perGuest ? `<span class="split-note">about ${money(c.share * budget / guests)} a guest</span>` : ''}
      </li>`).join('')}</ul>
    <div class="ours"><p>Flowers and photography: <strong>${money(ours)}</strong></p>
    <a class="button" href="#book" data-use-budget>Ask what that gets you</a></div>`;
  result.querySelector('[data-use-budget]').addEventListener('click', () => {
    const field = document.querySelector('[data-book-budget]');
    if (field) field.value = money(ours);
  });
}
form?.addEventListener('input', plan);
if (form) plan();

// Booking inquiry: connect it to your email or CRM
document.querySelector('[data-book-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const names = new FormData(event.target).get('names');
  document.querySelector('[data-book-note]').textContent = `Thank you, ${names}. We'll reply within two days.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
