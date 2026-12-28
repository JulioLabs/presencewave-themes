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

// The four days: change these to your own schedule
const DAYS = [
  { tab: 'Thursday', title: 'Arrive and settle', intro: 'Come up the forest road in the afternoon, find your cabin and slow down.', items: [
    ['15:00', 'Arrive', 'Tea, a walk round the land and your cabin key.'],
    ['17:30', 'Opening circle', 'Meet the group and the guides by the fire.'],
    ['18:30', 'Gentle yoga', 'An hour to let the drive go.'],
    ['19:30', 'Dinner', 'A long, warm, plant-based supper.']] },
  { tab: 'Friday', title: 'Into the old forest', intro: 'The first long walk, at the pace of the slowest walker.', items: [
    ['7:30', 'Morning practice', 'Breathing and slow flow in the barn.'],
    ['9:00', 'Breakfast', 'Porridge, fruit and bread from the oven.'],
    ['10:30', 'Forest walk', 'Three hours among the oldest trees, with stops to sit and listen.'],
    ['16:00', 'Sauna and stream', 'Heat, cold water and a blanket by the fire.'],
    ['19:00', 'Dinner', 'Then tea and an early night.']] },
  { tab: 'Saturday', title: 'A quiet day', intro: 'Silence until lunch, then an afternoon of your own.', items: [
    ['7:30', 'Silent practice', 'Yoga and sitting, without talking.'],
    ['9:00', 'Silent breakfast', 'Notice the taste of things.'],
    ['11:00', 'Solo sit', 'An hour alone in a spot of your choosing.'],
    ['13:00', 'Lunch and talk', 'Silence ends with the best meal of the week.'],
    ['17:30', 'Restorative yoga', 'Long, supported poses as the light goes.']] },
  { tab: 'Sunday', title: 'Carry it home', intro: 'A last walk and a plan for keeping some of this.', items: [
    ['7:30', 'Morning practice', 'The full sequence, so you can do it at home.'],
    ['9:30', 'Last walk', 'An easy loop to the falls.'],
    ['12:00', 'Closing circle', 'What you take back with you.'],
    ['13:00', 'Lunch and go', 'Leave whenever suits.']] }
];
const MONTHS_AHEAD = [2, 4, 6];  // retreats run in these months from now

const tabs = document.querySelector('[data-day-tabs]');
const panel = document.querySelector('[data-day-panel]');
if (tabs && panel) {
  tabs.innerHTML = DAYS.map((day, index) => `<button type="button" role="tab" aria-selected="${index === 0}" data-day="${index}">Day ${index + 1} · ${day.tab}</button>`).join('');
  const show = index => {
    const day = DAYS[index];
    tabs.querySelectorAll('button').forEach(button => button.setAttribute('aria-selected', button.dataset.day === String(index)));
    panel.innerHTML = `<div><p class="eyebrow">Day ${index + 1}</p><h3>${day.title}</h3><p>${day.intro}</p></div>
      <ol class="timeline">${day.items.map(([time, what, detail]) => `<li><time>${time}</time><p><strong>${what}</strong>${detail}</p></li>`).join('')}</ol>`;
  };
  tabs.addEventListener('click', event => {
    const button = event.target.closest('[data-day]');
    if (button) show(Number(button.dataset.day));
  });
  show(0);
}

const monthSelect = document.querySelector('[data-month-select]');
if (monthSelect) {
  monthSelect.innerHTML = MONTHS_AHEAD.map(ahead => {
    const month = new Date(); month.setDate(1); month.setMonth(month.getMonth() + ahead);
    const label = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    return `<option>${label}</option>`;
  }).join('') + '<option>Not sure yet</option>';
}

// Forms: connect them to your email, CRM or booking tool
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${new FormData(form).get('name')}! ${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
