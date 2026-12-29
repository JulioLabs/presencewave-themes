// Age check: asks once, then remembers the answer in this browser
const gate = document.querySelector('[data-age-gate]');
const AGE_KEY = 'age-ok';
let ageOk = false;
try { ageOk = localStorage.getItem(AGE_KEY) === 'yes'; } catch (error) { /* private mode: ask every visit */ }
if (gate && !ageOk) {
  gate.hidden = false;
  document.body.classList.add('gated');
  gate.querySelector('[data-age-yes]').focus();
  gate.querySelector('[data-age-yes]').addEventListener('click', () => {
    try { localStorage.setItem(AGE_KEY, 'yes'); } catch (error) { /* ignore */ }
    gate.hidden = true;
    document.body.classList.remove('gated');
  });
  gate.querySelector('[data-age-no]').addEventListener('click', () => {
    gate.querySelector('[data-age-note]').textContent = 'Sorry, you need to be 21 or older to visit. We hope to see you then.';
  });
}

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

// The club: change these to your own. "bottle" is the average price of a bottle in that mix.
const MIXES = { red: { name: 'All red', bottle: 38 }, white: { name: 'White and rosé', bottle: 30 }, mixed: { name: 'A bit of everything', bottle: 34 } };
const TIERS = {
  3: { name: 'Cellar Friend', discount: 0.1, perks: ['Free tastings for two', '10% off every bottle', 'Pickup parties'] },
  6: { name: 'Cellar Club', discount: 0.15, perks: ['Free tastings for two', '15% off every bottle', 'Pickup parties', 'Small lots first'] },
  12: { name: 'Reserve Club', discount: 0.2, perks: ['Free tastings for four', '20% off every bottle', 'Pickup parties', 'Small lots first', 'A library wine in every box'] }
};
const OFTEN = { 6: 'every 2 months', 4: '4 times a year', 2: 'twice a year' };

const money = value => `$${Math.round(value).toLocaleString('en-US')}`;
const picker = document.querySelector('[data-picker]');
if (picker) {
  const render = () => {
    const choice = Object.fromEntries(new FormData(picker));
    const tier = TIERS[choice.bottles];
    const mix = MIXES[choice.mix];
    const shipment = Math.round(Number(choice.bottles) * mix.bottle * (1 - tier.discount));
    const year = shipment * Number(choice.often);
    document.querySelector('[data-result]').innerHTML = `<p class="result-tag">${tier.name}</p>
      <h3>${choice.bottles} bottles, ${mix.name.toLowerCase()}</h3>
      <dl class="result-facts">
        <div><dt>Each box</dt><dd>${money(shipment)}</dd></div>
        <div><dt>A year</dt><dd>${money(year)}</dd></div>
        <div><dt>You save</dt><dd>${Math.round(tier.discount * 100)}%</dd></div>
      </dl>
      <ul class="perk-list">${tier.perks.map(perk => `<li>${perk}</li>`).join('')}</ul>
      <a class="button button-plum" href="#join">Ask to join</a>`;
    const summary = document.querySelector('[data-club-summary]');
    if (summary) summary.value = `${tier.name}: ${choice.bottles} bottles, ${mix.name.toLowerCase()}, ${OFTEN[choice.often]}, ${money(shipment)} a box`;
  };
  picker.addEventListener('change', render);
  render();
}

// Forms: connect them to your email or club software
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const name = new FormData(form).get('name');
  form.querySelector('[data-contact-note]').textContent = `Thank you, ${name}! ${form.dataset.contactForm}`;
  const keep = form.querySelector('[data-club-summary]')?.value;
  form.reset();
  if (keep) form.querySelector('[data-club-summary]').value = keep;
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
