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

// Call times: change these to your own. Calls run on weekdays; BOOKED lists times already taken,
// as "day offset from today-time".
const TIMES = ['9:00 AM', '11:30 AM', '2:00 PM', '4:30 PM', '6:00 PM'];
const DAYS_AHEAD = 14;
const BOOKED = ['1-9:00 AM', '1-2:00 PM', '2-11:30 AM', '4-6:00 PM', '5-9:00 AM'];

const picker = document.querySelector('[data-picker]');
const slotField = document.querySelector('[data-slot-field]');
if (picker) {
  const days = [];
  for (let offset = 1; days.length < 8 && offset <= DAYS_AHEAD; offset += 1) {
    const date = new Date(); date.setDate(date.getDate() + offset);
    if (date.getDay() !== 0 && date.getDay() !== 6) days.push({ offset, date });
  }
  picker.querySelector('[data-days]').innerHTML = days.map((day, index) => `<label class="slot">
    <input type="radio" name="day" value="${day.offset}"${index === 0 ? ' checked' : ''}>
    ${day.date.toLocaleDateString('en-US', { weekday: 'short' })}<small>${day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</small></label>`).join('');

  const renderTimes = () => {
    const day = new FormData(picker).get('day');
    picker.querySelector('[data-times]').innerHTML = TIMES.map(time => {
      const taken = BOOKED.includes(`${day}-${time}`);
      return `<label class="slot"><input type="radio" name="time" value="${time}"${taken ? ' disabled' : ''}>${time}<small>${taken ? 'Taken' : '20 min'}</small></label>`;
    }).join('');
    const first = picker.querySelector('[name="time"]:not(:disabled)');
    if (first) first.checked = true;
  };
  const renderPicked = () => {
    const data = new FormData(picker);
    const day = days.find(item => String(item.offset) === data.get('day'));
    const text = data.get('time')
      ? `${day.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${data.get('time')}`
      : 'That day is full. Pick another day.';
    picker.querySelector('[data-picked]').textContent = data.get('time') ? `Your call: ${text}` : text;
    if (slotField) slotField.value = data.get('time') ? `${day.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}, ${data.get('time')}` : '';
  };
  picker.addEventListener('change', event => {
    if (event.target.name === 'day') renderTimes();
    renderPicked();
  });
  renderTimes();
  renderPicked();
}

// Forms: connect them to your email list, calendar or CRM
const guideForm = document.querySelector('[data-guide-form]');
guideForm?.addEventListener('submit', event => {
  event.preventDefault();
  guideForm.querySelector('[data-guide-note]').textContent = `On its way, ${new FormData(guideForm).get('name')}! Check your inbox.`;
  guideForm.reset();
});
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${new FormData(form).get('name')}! ${form.dataset.contactForm}`;
  const slot = slotField?.value;
  form.reset();
  if (slotField) slotField.value = slot;
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
