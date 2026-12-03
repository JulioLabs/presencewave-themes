// Mobile navigation
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.primary-nav');
menuToggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', open);
});

// Suite picker: replace the suites, prices and extras with your own.
// "cats" is how many cats from one home fit; each extra cat adds EXTRA_CAT a night.
const SUITES = [
  { id: 'nook', name: 'Cozy Nook', art: 'art-nook', note: 'Three levels and a hideaway, for 1 cat', cats: 1, price: 32 },
  { id: 'window', name: 'Window Suite', art: 'art-window', note: 'Sunny shelf by the bird feeder, up to 2 cats', cats: 2, price: 42 },
  { id: 'penthouse', name: 'Penthouse', art: 'art-penthouse', note: 'A walk-in room, up to 3 cats', cats: 3, price: 58 }
];
const EXTRA_CAT = 12;
// Extras: [name, price, per night (true) or once (false)]
const EXTRAS = [
  ['Daily brushing', 6, true],
  ['Sunroom playtime', 8, true],
  ['Evening video call', 5, true],
  ['Going-home groom', 35, false]
];

const money = value => '$' + Math.round(value).toLocaleString('en-US');
const picker = document.querySelector('[data-picker]');

function estimate() {
  const suite = SUITES.find(item => item.id === picker.querySelector('input[name="suite"]:checked').value);
  const nights = Math.max(1, Math.min(60, Number(picker.querySelector('[data-nights]').value) || 1));
  const cats = Number(picker.querySelector('[data-cats]').value);
  const lines = [[`${nights} night${nights === 1 ? '' : 's'} × ${money(suite.price)}`, suite.price * nights]];
  if (cats > 1) lines.push([`${cats - 1} more cat${cats > 2 ? 's' : ''} sharing`, EXTRA_CAT * (cats - 1) * nights]);
  picker.querySelectorAll('[data-extras] input:checked').forEach(input => {
    const [name, price, perNight] = EXTRAS[Number(input.value)];
    lines.push([name, perNight ? price * nights : price]);
  });
  const total = lines.reduce((sum, [, value]) => sum + value, 0);
  return { suite, nights, cats, lines, total };
}

function render() {
  const { suite, cats, lines, total } = estimate();
  picker.querySelector('[data-estimate-suite]').textContent = suite.name;
  picker.querySelector('[data-estimate-lines]').innerHTML = lines.map(([name, value]) => `<li><span>${name}</span><span>${money(value)}</span></li>`).join('');
  picker.querySelector('[data-estimate-total]').textContent = money(total);
  const bigger = SUITES.find(item => item.cats >= cats);
  picker.querySelector('[data-warning]').textContent = cats > suite.cats ? `The ${suite.name} fits ${suite.cats} cat${suite.cats === 1 ? '' : 's'}. Try the ${bigger.name}.` : '';
  picker.querySelector('[data-request]').classList.toggle('is-disabled', cats > suite.cats);
}

if (picker) {
  const options = picker.querySelector('[data-suite-options]');
  SUITES.forEach((suite, index) => {
    const label = document.createElement('label');
    label.className = 'suite-option';
    label.innerHTML = `<input type="radio" name="suite" value="${suite.id}" ${index === 1 ? 'checked' : ''}>
      <div class="suite-art ${suite.art}" aria-hidden="true"></div><strong>${suite.name}</strong><span>${suite.note} · ${money(suite.price)}/night</span>`;
    options.append(label);
  });
  const extras = picker.querySelector('[data-extras]');
  EXTRAS.forEach(([name, price, perNight], index) => {
    const label = document.createElement('label');
    label.className = 'extra';
    label.innerHTML = `<input type="checkbox" value="${index}"><span>${name}</span><span>+${money(price)}${perNight ? ' a night' : ''}</span>`;
    extras.append(label);
  });
  picker.addEventListener('input', render);
  picker.addEventListener('change', render);
  render();

  picker.querySelector('[data-request]').addEventListener('click', event => {
    event.preventDefault();
    const { suite, nights, cats, total } = estimate();
    if (cats > suite.cats) return;
    location.href = 'contact.html?' + new URLSearchParams({ suite: suite.name, nights, cats, estimate: Math.round(total) });
  });
}

// Contact page: show the stay carried over from the suite picker
const params = new URLSearchParams(location.search);
const stayBox = document.querySelector('[data-stay-box]');
if (stayBox && params.get('suite')) {
  const cats = params.get('cats');
  const summary = `${params.get('suite')}, ${params.get('nights')} nights, ${cats} cat${cats === '1' ? '' : 's'}, estimate ${money(Number(params.get('estimate')))}`;
  stayBox.innerHTML = `<strong>Your stay:</strong> ${summary}`;
  stayBox.classList.add('show');
  document.querySelector('[data-stay-field]').value = summary;
}

// Contact form: connect it to your email, CRM or booking software
document.querySelector('[data-contact-form]')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.target);
  document.querySelector('[data-contact-note]').textContent = `Thank you, ${data.get('name')}! We'll reply today about ${data.get('cat')}'s stay.`;
  event.target.reset();
  stayBox?.classList.remove('show');
});

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
