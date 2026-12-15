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

// Office move planner: change these to how your projects usually run.
const PEOPLE_PER_NIGHT = 60;      // workstations one full crew moves in a night
const PEOPLE_PER_MOVER = 8;       // movers per workstation moved in a night
const DISTANCE = {
  building: { label: 'within the building', nights: 0 },
  town: { label: 'across town', nights: 0 },
  region: { label: 'to another city', nights: 1 }
};

const planner = document.querySelector('[data-planner]');
if (planner) {
  const staffOut = planner.querySelector('[data-staff-out]');
  const render = () => {
    const data = new FormData(planner);
    const staff = Number(data.get('staff'));
    const distance = DISTANCE[data.get('distance')];
    const it = Boolean(data.get('it'));
    const furniture = Boolean(data.get('furniture'));
    const afterHours = Boolean(data.get('afterHours'));
    staffOut.textContent = staff;
    const nights = Math.max(1, Math.ceil(staff / PEOPLE_PER_NIGHT)) + distance.nights + (furniture && staff > 80 ? 1 : 0);
    const crew = Math.min(30, Math.max(4, Math.ceil(Math.min(staff, PEOPLE_PER_NIGHT) / PEOPLE_PER_MOVER) * 2));
    const leadWeeks = staff <= 25 ? 3 : staff <= 100 ? 6 : 10;
    const phases = [
      { name: 'Site survey and move plan', when: `Week 1`, note: 'Walk-through of both spaces, inventory and a move-night schedule.' },
      { name: 'Floor plan and labels', when: `Week ${Math.max(2, leadWeeks - 3)}`, note: 'Every desk and crate gets a label that matches the new floor plan.' },
      furniture && { name: 'Furniture install at the new space', when: `Week ${leadWeeks - 1}`, note: 'New or moved workstations installed before move night.' },
      { name: 'Crates delivered, teams pack', when: `Week ${leadWeeks}`, note: 'Staff pack their desks; we pack shared areas, kitchens and files.' },
      { name: `Move ${nights === 1 ? 'night' : `nights (${nights})`}`, when: afterHours ? 'After hours' : 'Business hours', note: `Crews move ${distance.label}${it ? ', with IT disconnected and reconnected at each desk' : ''}.`, move: true },
      { name: 'Day-one support', when: 'First morning', note: 'A crew stays on site to fix anything not where it should be.' }
    ].filter(Boolean);
    document.querySelector('[data-lead]').textContent = `${leadWeeks} weeks ahead`;
    document.querySelector('[data-nights]').textContent = nights;
    document.querySelector('[data-crew]').textContent = `${crew} movers`;
    document.querySelector('[data-phases]').innerHTML = phases.map(phase =>
      `<li class="${phase.move ? 'move' : ''}"><strong>${phase.name}</strong><em>${phase.when}</em><small>${phase.note}</small></li>`).join('');
    sessionStorage.setItem('officePlan', `Plan: ${staff} people, ${distance.label}, ${nights} move night(s), ${crew} movers${it ? ', IT' : ''}${furniture ? ', furniture' : ''}${afterHours ? ', after hours' : ''}.`);
  };
  planner.addEventListener('input', render);
  render();
}

// Contact page: carry the plan into the form
const planNotes = document.querySelector('[data-plan-notes]');
if (planNotes && sessionStorage.getItem('officePlan')) planNotes.value = sessionStorage.getItem('officePlan');

// Forms: connect them to your email or CRM
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${data.get('name')}! A project manager will call within one business day.`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
