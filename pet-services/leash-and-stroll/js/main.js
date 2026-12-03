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

// Service area: replace with your own ZIP codes and neighborhood names.
// NEARBY codes are covered for a small travel fee.
const AREA = { '80302': 'Downtown and Mapleton Hill', '80303': 'Table Mesa', '80304': 'North Boulder', '80305': 'Martin Acres' };
const NEARBY = { '80301': 'Gunbarrel', '80027': 'Louisville' };
const TRAVEL_FEE = 4;

// Weekly plan prices, per walk for one dog; a second dog adds EXTRA_DOG per walk.
// Five or more walks a week get WEEKLY_DISCOUNT off.
const LENGTHS = [['30 min', 25], ['45 min', 32], ['60 min', 38]];
const DOGS = [['1 dog', 0], ['2 dogs', 8], ['3 dogs', 14]];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKLY_DISCOUNT = 0.1;

let zipStatus = null;

function checkZip(zip) {
  const result = document.querySelector('[data-zip-result]');
  zip = String(zip || '').trim();
  result.className = 'zip-result';
  if (!/^\d{5}$/.test(zip)) {
    result.textContent = 'Please enter a 5-digit ZIP code.';
    zipStatus = null;
    return;
  }
  if (AREA[zip]) {
    result.textContent = `Yes! We walk ${AREA[zip]} every weekday.`;
    result.classList.add('yes');
    zipStatus = { zip, fee: 0 };
  } else if (NEARBY[zip]) {
    result.textContent = `We cover ${NEARBY[zip]} for a $${TRAVEL_FEE} travel fee a visit.`;
    result.classList.add('near');
    zipStatus = { zip, fee: TRAVEL_FEE };
  } else {
    result.textContent = "Not yet, sorry. Send us your details below and we'll tell you when we start walking your area.";
    result.classList.add('no');
    zipStatus = { zip, fee: 0, outside: true };
  }
  const startZip = document.querySelector('[data-start-zip]');
  if (startZip) startZip.value = zip;
  renderPlan();
}

document.querySelector('[data-zip-list]').textContent = Object.values(AREA).join(', ') + ', and ' + Object.values(NEARBY).join(' and ') + ' (travel fee)';

document.querySelector('[data-zip-check]')?.addEventListener('submit', event => {
  event.preventDefault();
  checkZip(new FormData(event.target).get('zip'));
});
document.querySelector('[data-zip-quick]')?.addEventListener('submit', event => {
  event.preventDefault();
  const zip = new FormData(event.target).get('zip');
  document.querySelector('[data-zip-input]').value = zip;
  checkZip(zip);
  document.querySelector('#area').scrollIntoView();
});

// Weekly plan
const plan = document.querySelector('[data-plan]');
const choice = { days: new Set([0, 2, 4]), length: 0, dogs: 0 };

function control(container, type, name, items, isChecked, onChange) {
  items.forEach((item, index) => {
    const label = document.createElement('label');
    label.className = type === 'checkbox' ? 'day' : 'seg';
    label.innerHTML = `<input type="${type}" name="${name}" ${isChecked(index) ? 'checked' : ''}>${Array.isArray(item) ? item[0] : item}`;
    label.querySelector('input').addEventListener('change', event => onChange(index, event.target.checked));
    container.append(label);
  });
}

function weekly() {
  const walks = choice.days.size;
  const perWalk = LENGTHS[choice.length][1] + DOGS[choice.dogs][1] + (zipStatus?.fee || 0);
  const discount = walks >= 5 ? WEEKLY_DISCOUNT : 0;
  const total = Math.round(walks * perWalk * (1 - discount));
  return { walks, perWalk, discount, total };
}

function renderPlan() {
  if (!plan) return;
  const { walks, perWalk, discount, total } = weekly();
  plan.querySelector('[data-plan-total]').textContent = `$${total}`;
  plan.querySelector('[data-plan-meta]').textContent = walks
    ? `Estimate: ${walks} walk${walks === 1 ? '' : 's'} × $${perWalk}${discount ? `, ${discount * 100}% off for 5+ walks` : ''}${zipStatus?.fee ? ', travel fee included' : ''}. Billed monthly.`
    : 'Pick at least one day.';
}

if (plan) {
  control(plan.querySelector('[data-days]'), 'checkbox', 'day', DAYS, index => choice.days.has(index), (index, checked) => {
    checked ? choice.days.add(index) : choice.days.delete(index);
    renderPlan();
  });
  control(plan.querySelector('[data-lengths]'), 'radio', 'length', LENGTHS, index => index === choice.length, index => { choice.length = index; renderPlan(); });
  control(plan.querySelector('[data-dogs]'), 'radio', 'dogs', DOGS, index => index === choice.dogs, index => { choice.dogs = index; renderPlan(); });
  renderPlan();

  plan.querySelector('[data-plan-use]').addEventListener('click', () => {
    const { total } = weekly();
    const days = [...choice.days].sort().map(index => DAYS[index]).join(', ');
    const field = document.querySelector('[data-start-plan]');
    if (field) field.value = `${LENGTHS[choice.length][0]} walks on ${days || 'no days yet'}, ${DOGS[choice.dogs][0]}: about $${total} a week`;
  });
}

// Start form: connect it to your email, CRM or scheduling software
document.querySelector('[data-start-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('[data-start-note]').textContent = `Thanks, ${data.get('name')}! We'll be in touch to set up a meet and greet with ${data.get('dog')}.`;
  event.target.reset();
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
