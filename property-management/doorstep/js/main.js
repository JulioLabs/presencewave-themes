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

// Homes for rent: change these to your own. "inDays" is how many days from now the home is free (0 = now);
// use your real dates if you prefer. "pets" lists what is allowed, "art" only colors the drawing.
const HOMES = [
  { id: 'garden', name: 'Garden Street House', type: 'House', beds: 3, baths: 2, sqft: 1480, rent: 2150, deposit: 2150, inDays: 12, pets: ['cat', 'dog'], art: '--wall:#e8775a;--w:170px' },
  { id: 'linden', name: 'Linden Duplex, Unit B', type: 'Duplex', beds: 2, baths: 1, sqft: 940, rent: 1475, deposit: 1475, inDays: 0, pets: ['cat'], art: '--wall:#7f9c8c;--w:200px;--h:66px;--roof:30px' },
  { id: 'mill', name: 'Mill Row, Apt 3', type: 'Apartment', beds: 1, baths: 1, sqft: 640, rent: 1120, deposit: 1120, inDays: 0, pets: [], art: '--wall:#b9c3de;--w:120px;--h:112px;--roof:12px;--shape:none' },
  { id: 'harbor', name: 'Harbor Lane Townhome', type: 'Townhome', beds: 3, baths: 2.5, sqft: 1620, rent: 2380, deposit: 2380, inDays: 40, pets: ['cat', 'dog'], art: '--wall:#f0b9a8;--w:130px;--h:96px;--roof:34px' },
  { id: 'orchard', name: 'Orchard Court, Apt 6', type: 'Apartment', beds: 2, baths: 1, sqft: 860, rent: 1390, deposit: 1390, inDays: 25, pets: ['cat', 'dog'], art: '--wall:#8fa0cf;--w:150px;--h:104px;--roof:12px;--shape:none' },
  { id: 'quarry', name: 'Quarry Road Cottage', type: 'House', beds: 2, baths: 1, sqft: 910, rent: 1590, deposit: 1590, inDays: 70, pets: ['dog'], art: '--wall:#f3d9a4;--w:140px;--h:62px;--roof:48px' }
];
const APPLICATION_FEE = 45;  // per adult
const PET_FEE = 250;         // once, for a cat or dog

const finder = document.querySelector('[data-finder]');
if (finder) {
  const money = value => `$${value.toLocaleString('en-US')}`;
  const day = days => { const date = new Date(); date.setDate(date.getDate() + days); return date; };
  const shortDate = date => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  // "Move in by" offers the end of this month and the next five
  finder.querySelector('[data-months]').innerHTML = Array.from({ length: 6 }, (_, index) => {
    const end = new Date(); end.setDate(1); end.setMonth(end.getMonth() + index + 1); end.setDate(0);
    return `<option value="${end.getTime()}"${index === 2 ? ' selected' : ''}>${end.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</option>`;
  }).join('');
  const homeSelect = document.querySelector('[data-home-select]');
  if (homeSelect) {
    homeSelect.innerHTML = HOMES.map(home => `<option value="${home.id}">${home.name}, ${money(home.rent)}</option>`).join('') + '<option value="any">Not sure yet</option>';
  }

  const render = () => {
    const data = new FormData(finder);
    const pets = data.get('pets');
    const lastDay = new Date(Number(data.get('month'))); lastDay.setHours(23, 59);
    const matches = HOMES.filter(home => home.beds >= Number(data.get('beds')) && home.rent <= Number(data.get('rent'))
      && day(home.inDays) <= lastDay && (pets === 'none' || home.pets.includes(pets)))
      .sort((a, b) => a.inDays - b.inDays);
    document.querySelector('[data-count]').textContent = matches.length === 1 ? '1 home fits' : `${matches.length} homes fit`;
    document.querySelector('[data-homes]').innerHTML = matches.map(home => {
      const petFee = pets === 'none' ? 0 : PET_FEE;
      return `<article class="home">
        <div class="home-art" style="${home.art}" aria-hidden="true"><i></i></div>
        <div class="home-body">
          <p class="home-rent">${money(home.rent)} <small>a month</small></p>
          <h3>${home.name}</h3>
          <p class="home-facts">${home.beds} bed, ${home.baths} bath, ${home.sqft.toLocaleString('en-US')} sq ft. ${home.inDays ? `Free ${shortDate(day(home.inDays))}` : 'Free now'}</p>
          <dl class="home-cost">
            <div><dt>First month</dt><dd>${money(home.rent)}</dd></div>
            <div><dt>Deposit</dt><dd>${money(home.deposit)}</dd></div>
            <div><dt>Application, per adult</dt><dd>${money(APPLICATION_FEE)}</dd></div>
            ${petFee ? `<div><dt>Pet fee</dt><dd>${money(petFee)}</dd></div>` : ''}
            <div class="total"><dt>To move in</dt><dd>${money(home.rent + home.deposit + APPLICATION_FEE + petFee)}</dd></div>
          </dl>
          <a class="button" href="#tour" data-tour="${home.id}">Request a tour</a>
        </div>
      </article>`;
    }).join('') || '<p class="home-empty">Nothing fits all of that right now. Try a later month or a higher rent, or send a tour request with “Not sure yet” and we\'ll call you when one opens.</p>';
  };
  finder.addEventListener('change', render);
  render();

  // "Request a tour" picks the home in the form
  document.querySelector('[data-homes]').addEventListener('click', event => {
    const link = event.target.closest('[data-tour]');
    if (link && homeSelect) homeSelect.value = link.dataset.tour;
  });
}

// Forms: connect them to your email, CRM or property management software
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${new FormData(form).get('name')}! ${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
