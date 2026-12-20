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

// Repair triage: change the rooms, problems and advice to fit your buildings.
// "level" is emergency, urgent or routine; LEVELS says what each one means for you.
const LEVELS = {
  emergency: { label: 'Emergency', reply: 'We come now, day or night.', className: 'emergency-level' },
  urgent: { label: 'Urgent', reply: 'We come within 24 hours.', className: 'urgent' },
  routine: { label: 'Routine', reply: 'We come within 3 business days.', className: '' }
};
const ROOMS = {
  kitchen: { label: 'Kitchen', icon: '<path d="M6 10h20v18H6zM6 16h20M11 13h2M17 13h2M11 21h10"/>', problems: [
    { label: 'Water leaking under the sink', level: 'urgent', now: ['Turn the small valves under the sink clockwise', 'Put a bucket under the drip', 'Move anything that can get wet'] },
    { label: 'Gas smell', level: 'emergency', call911: true, now: ['Leave now, with everyone', "Don't touch switches or light anything", 'Call 911 or the gas company from outside, then us'] },
    { label: 'Fridge or stove not working', level: 'routine', now: ['Check the plug and the breaker once', 'Keep the fridge door closed', "Tell us if there's medicine in it: we'll come sooner"] },
    { label: 'Sink drains slowly', level: 'routine', now: ['Skip the drain cleaner, it harms old pipes', 'Run hot water and try a plunger'] } ] },
  bathroom: { label: 'Bathroom', icon: '<path d="M4 17h24v3a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6zM8 17V8a3 3 0 0 1 6 0M10 26v3M22 26v3"/>', problems: [
    { label: 'Toilet overflowing', level: 'emergency', now: ['Turn the valve behind the toilet clockwise', "Don't flush again", 'Put towels at the door'] },
    { label: 'The only toilet is blocked', level: 'urgent', now: ['Try a plunger, ten slow pushes', "Don't flush again until it drains"] },
    { label: 'Tap or shower dripping', level: 'routine', now: ['Note if it is hot or cold water', 'Nothing else to do: we will bring the parts'] },
    { label: 'Fan not working or mold', level: 'routine', now: ['Keep the door open after showers', 'Send us a photo of the spot'] } ] },
  heat: { label: 'Heat and cooling', icon: '<path d="M16 4v24M6 10l20 12M26 10L6 22"/>', problems: [
    { label: 'No heat in cold weather', level: 'emergency', now: ['Check the thermostat is on heat', 'Check the breaker once', "Don't heat with an oven or a grill"] },
    { label: 'No air conditioning', level: 'urgent', now: ['Set it to cool and change the batteries', 'Close the blinds', "Tell us if the heat is a health risk: we'll come sooner"] },
    { label: 'Noisy or uneven', level: 'routine', now: ['Keep vents and radiators clear', 'Note which room and when'] } ] },
  doors: { label: 'Doors and windows', icon: '<path d="M9 28V4h14v24M5 28h22M19 16v1"/>', problems: [
    { label: "Outside door won't lock", level: 'emergency', now: ['Stay in, or take valuables with you', "Call us, don't wait for a text"] },
    { label: 'Broken window glass', level: 'urgent', now: ['Keep people and pets away', 'Tape cardboard over it if it is safe'] },
    { label: 'Door sticks or handle is loose', level: 'routine', now: ['Send us a photo', 'Tell us if it is hard to open in a hurry'] } ] },
  power: { label: 'Power', icon: '<path d="M18 3L7 18h8l-2 11 12-16h-8z"/>', problems: [
    { label: 'Sparks or a burning smell', level: 'emergency', call911: true, now: ['Leave if there is smoke, and call 911', 'Turn off the main breaker if you can reach it safely', 'Then call us'] },
    { label: 'Part of the home has no power', level: 'urgent', now: ['Reset the breaker once, not twice', 'Unplug what was on when it stopped'] },
    { label: 'One outlet or light is dead', level: 'routine', now: ['Try another bulb', 'Press reset on the nearest bathroom or kitchen outlet'] } ] },
  outside: { label: 'Hall and outside', icon: '<path d="M16 4l9 12h-5l5 7H7l5-7H7zM16 23v6"/>', problems: [
    { label: 'Hall or stair light out', level: 'urgent', now: ['Use your phone light on the stairs', 'Tell us which floor'] },
    { label: 'Ice, branch or a trip hazard', level: 'urgent', now: ['Go around it', 'Warn your neighbors if you can'] },
    { label: 'Trash area or laundry room', level: 'routine', now: ['Send us a photo', 'Use the other machine for now'] } ] }
};

const triage = document.querySelector('[data-triage]');
if (triage) {
  const rooms = triage.querySelector('[data-rooms]');
  const problems = triage.querySelector('[data-problems]');
  const ticket = document.querySelector('[data-ticket]');
  let room = 'kitchen';

  rooms.innerHTML = Object.entries(ROOMS).map(([id, item]) =>
    `<label><input type="radio" name="room" value="${id}"${id === room ? ' checked' : ''}><svg viewBox="0 0 32 32" aria-hidden="true">${item.icon}</svg>${item.label}</label>`).join('');

  const showTicket = index => {
    const problem = ROOMS[room].problems[index];
    const level = LEVELS[problem.level];
    const action = problem.level === 'emergency'
      ? `<a class="button" href="${problem.call911 ? 'tel:911' : 'tel:+15550158800'}">${problem.call911 ? 'Call 911' : 'Call (555) 015-8800'}</a>`
      : '<a class="button" href="#request">Open this ticket</a>';
    ticket.innerHTML = `
      <span class="ticket-level ${level.className}">${level.label}</span>
      <h2>${problem.call911 ? 'Get out first. Then call.' : level.reply}</h2>
      <p>${ROOMS[room].label}: ${problem.label.charAt(0).toLowerCase()}${problem.label.slice(1)}.</p>
      <h3>Right now</h3>
      <ul>${problem.now.map(step => `<li>${step}</li>`).join('')}</ul>
      ${action}`;
    // Carry the room and problem into the request form
    document.querySelector('[data-problem-field]').value = `${ROOMS[room].label}: ${problem.label}`;
  };
  const showProblems = () => {
    problems.innerHTML = ROOMS[room].problems.map((problem, index) =>
      `<label><input type="radio" name="problem" value="${index}"${index === 0 ? ' checked' : ''}>${problem.label}</label>`).join('');
    showTicket(0);
  };
  rooms.addEventListener('change', event => { room = event.target.value; showProblems(); });
  problems.addEventListener('change', event => showTicket(Number(event.target.value)));
  showProblems();
}

// Forms: connect them to your email, CRM or property management software
document.querySelectorAll('[data-contact-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[data-contact-note]').textContent = `Thanks, ${new FormData(form).get('name')}! ${form.dataset.contactForm}`;
  form.reset();
}));

document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
