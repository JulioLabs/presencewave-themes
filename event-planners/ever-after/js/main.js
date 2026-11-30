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

// Date availability: replace with your own calendar. Dates are YYYY-MM-DD.
const BOOKED = ['2027-05-08', '2027-05-15', '2027-05-22', '2027-06-05', '2027-06-12', '2027-06-19', '2027-09-18', '2027-10-02', '2027-10-09', '2027-10-16'];
// Dates with one planner still free: we can take one more wedding
const NEARLY_FULL = ['2027-04-24', '2027-05-29', '2027-06-26', '2027-09-25', '2027-10-23'];
// Busy months: Saturdays in these months are marked as popular
const PEAK_MONTHS = [4, 5, 6, 9, 10];

const iso = date => date.toISOString().slice(0, 10);
const nice = value => new Date(value + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

// Today as the earliest date to pick
const dateInput = document.querySelector('[data-date-input]');
if (dateInput) dateInput.min = iso(new Date());

// The next open Saturday for the hero card
const nextOpen = document.querySelector('[data-next-open]');
if (nextOpen) {
  const day = new Date();
  day.setDate(day.getDate() + 30);
  day.setDate(day.getDate() + ((6 - day.getDay() + 7) % 7));
  while (BOOKED.includes(iso(day)) || NEARLY_FULL.includes(iso(day))) day.setDate(day.getDate() + 7);
  nextOpen.textContent = day.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
}

const result = document.querySelector('[data-date-result]');
document.querySelector('[data-date-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const value = new FormData(event.target).get('date');
  if (!value) return;
  const month = Number(value.slice(5, 7));
  const saturday = new Date(value + 'T12:00:00').getDay() === 6;
  let state, title, text;
  if (BOOKED.includes(value)) {
    state = 'booked'; title = 'That date is booked';
    text = 'We\'re already planning a wedding that day. Try the Friday or Sunday, or ask about our partner planners.';
  } else if (NEARLY_FULL.includes(value)) {
    state = 'nearly'; title = 'One spot left';
    text = 'We can take one more wedding that day. Ask us to hold it while we talk.';
  } else {
    state = 'open'; title = 'Good news: it\'s open';
    text = saturday && PEAK_MONTHS.includes(month)
      ? 'Saturdays in this season fill quickly, so we\'d suggest getting in touch soon.'
      : 'We\'d love to hear about your plans.';
  }
  result.className = 'date-result is-' + state;
  result.innerHTML = `<p class="result-title">${title}</p><p class="result-date">${nice(value)}</p><p>${text}</p>
    ${state === 'booked' ? '' : '<a class="button button-small" href="#inquiry" data-hold>Ask us to hold it</a>'}`;
  result.querySelector('[data-hold]')?.addEventListener('click', () => {
    const inquiryDate = document.querySelector('[data-inquiry-date]');
    if (inquiryDate) inquiryDate.value = value;
  });
});

// Inquiry form: connect it to your email or CRM
document.querySelector('[data-inquiry-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const names = new FormData(event.target).get('names');
  document.querySelector('[data-inquiry-note]').textContent = `Thank you, ${names}! We'll reply within one day.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
