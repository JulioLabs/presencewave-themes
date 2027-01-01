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

// Roof estimate. Roof area = footprint × pitch factor × 1.1 for overhangs and waste.
// Change the prices (per square foot of roof, installed) to your own.
const STORIES = [{ name: 'One story', note: 'Ranch', value: 1 }, { name: 'Two stories', note: 'Most of the roof on top', value: 2 }, { name: 'Split level', note: 'Some of each', value: 1.5 }];
const PITCHES = [{ name: 'Low', note: 'Easy to walk on', factor: 1.05, labor: 1 }, { name: 'Medium', note: 'Most homes', factor: 1.15, labor: 1.05 }, { name: 'Steep', note: 'Harness needed', factor: 1.35, labor: 1.2 }];
const MATERIALS = [{ name: 'Shingles', note: 'Architectural', price: [4.5, 6] }, { name: 'Impact-rated', note: 'Class 4 shingles', price: [5.5, 7.5] }, { name: 'Metal', note: 'Standing seam', price: [10, 14] }];
const state = { stories: 0, pitch: 1, material: 0, house: 2000 };

const result = document.querySelector('[data-result]');
const house = document.querySelector('[data-house]');
const money = n => '$' + (Math.round(n / 100) * 100).toLocaleString('en-US');
const options = (el, items, active, key) => {
  el.innerHTML = items.map((item, i) => `<button type="button" data-${key}="${i}" aria-pressed="${i === active}">${item.name}<small>${item.note}</small></button>`).join('');
};
const area = () => {
  const footprint = state.house / STORIES[state.stories].value;
  return Math.round(footprint * PITCHES[state.pitch].factor * 1.1 / 10) * 10;
};
const render = () => {
  options(document.querySelector('[data-stories]'), STORIES, state.stories, 'stories');
  options(document.querySelector('[data-pitch]'), PITCHES, state.pitch, 'pitch');
  options(document.querySelector('[data-material]'), MATERIALS, state.material, 'material');
  document.querySelector('[data-house-out]').textContent = `${state.house.toLocaleString('en-US')} sq ft`;
  const roof = area();
  const m = MATERIALS[state.material], labor = PITCHES[state.pitch].labor;
  const low = roof * m.price[0] * labor, high = roof * m.price[1] * labor;
  result.innerHTML = `<p class="eyebrow">Your ballpark</p>
    <h3>${m.note} roof, ${PITCHES[state.pitch].name.toLowerCase()} pitch</h3>
    <p class="price">${money(low)}–${money(high)}</p>
    <dl>
      <div><dt>Roof area (about)</dt><dd>${roof.toLocaleString('en-US')} sq ft</dd></div>
      <div><dt>Roofing squares</dt><dd>${Math.ceil(roof / 100)}</dd></div>
      <div><dt>Time on your roof</dt><dd>${roof > 3200 || state.material === 2 ? '2–3 days' : '1 day'}</dd></div>
    </dl>
    <a class="button" href="#inspection" data-use-roof>Book an inspection with this</a>
    <small>A ballpark for a full replacement with tear-off, not a quote. Rotten decking, extra layers or skylights can add to it. Storm damage may be covered by your insurance.</small>`;
};
document.querySelector('.estimate')?.addEventListener('click', event => {
  const b = event.target.closest('[data-stories],[data-pitch],[data-material]');
  if (b) {
    const key = Object.keys(b.dataset)[0];
    state[key] = Number(b.dataset[key]);
    render();
  }
  if (event.target.closest('[data-use-roof]')) {
    const field = document.querySelector('[data-roof-field]');
    if (field) field.value = `${MATERIALS[state.material].note}, ${PITCHES[state.pitch].name.toLowerCase()} pitch, about ${area().toLocaleString('en-US')} sq ft of roof`;
  }
});
house?.addEventListener('input', () => { state.house = Number(house.value); render(); });
if (result) render();

// Forms: connect them to your email or CRM
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(form).get('name');
  form.querySelector('[data-contact-note]').textContent = `${name ? `Thanks, ${name}! ` : 'Thanks! '}${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
