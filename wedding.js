const registration = Date.parse('2027-07-05T16:00:00+03:00');
const responsesClose = Date.parse('2027-07-05T00:00:00+03:00');

const envelope = document.querySelector('.envelope-link');
const envelopeLetter = envelope.querySelector('.envelope-letter');
const invitation = document.querySelector('#invitation');
const invitationPage = document.querySelector('#invitation-page');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const petals = document.querySelector('.petals');
const petalToggle = document.querySelector('.petal-toggle');

const petalPositions = [7, 64, 27, 91, 43, 16, 82, 54, 33, 74, 2, 59, 20, 96, 48, 69];
for (const [index, position] of petalPositions.entries()) {
  const petal = document.createElement('span');
  const drift = (index % 2 ? 1 : -1) * (28 + index * 11 % 53);
  petal.style.setProperty('--petal-x', `${position}%`);
  petal.style.setProperty('--petal-y', `${index * 23 % 88 - 12}vh`);
  petal.style.setProperty('--petal-width', `${10 + index * 7 % 12}px`);
  petal.style.setProperty('--petal-drift', `${drift}px`);
  petal.style.setProperty('--petal-turn', `${index * 37 % 160 - 80}deg`);
  petal.style.setProperty('--petal-duration', `${15 + index * 7 % 10}s`);
  petal.style.setProperty('--petal-delay', `${-(index * 37 % 190) / 10}s`);
  petals.append(petal);
}

petalToggle.hidden = false;
petalToggle.addEventListener('click', () => {
  const paused = petalToggle.toggleAttribute('data-paused');
  petals.hidden = paused;
  const label = paused ? 'Включить лепестки' : 'Остановить лепестки';
  petalToggle.setAttribute('aria-label', label);
  petalToggle.title = label;
});

envelope.setAttribute('aria-controls', invitationPage.id);
envelope.setAttribute('aria-expanded', 'false');

envelope.addEventListener('click', (event) => {
  event.preventDefault();
  if (envelope.classList.contains('is-opening')) return;

  function showInvitation() {
    invitationPage.classList.add('is-open');
    envelope.setAttribute('aria-expanded', 'true');
    petals.classList.add('is-drifting');
    history.replaceState(null, '', '#invitation');
    invitation.focus({ preventScroll: true });
    invitation.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    envelope.classList.replace('is-opening', 'is-unsealed');
  }

  if (invitationPage.classList.contains('is-open')) {
    showInvitation();
    return;
  }

  envelope.classList.add('is-opening');
  const openingAnimations = envelopeLetter.getAnimations?.() ?? [];
  Promise.allSettled(openingAnimations.map((animation) => animation.finished)).then(() => {
    window.setTimeout(showInvitation, 2500);
  });
});

const clock = document.querySelector('#clock');
const clockTitle = document.querySelector('#countdown-title');
const units = Object.fromEntries(
  [...clock.querySelectorAll('[data-unit]')].map((number) => [number.dataset.unit, number])
);

function updateCountdown() {
  const remaining = registration - Date.now();
  if (remaining <= 0) {
    clock.hidden = true;
    clockTitle.textContent = 'Мы сказали ДА!';
    return;
  }

  const seconds = Math.ceil(remaining / 1000);
  units.days.textContent = Math.floor(seconds / 86400);
  units.hours.textContent = String(Math.floor(seconds / 3600) % 24).padStart(2, '0');
  units.minutes.textContent = String(Math.floor(seconds / 60) % 60).padStart(2, '0');
  units.seconds.textContent = String(seconds % 60).padStart(2, '0');
  window.setTimeout(updateCountdown, remaining % 1000 || 1000);
}

updateCountdown();

if (Date.now() >= responsesClose) {
  document.querySelector('#google-form').hidden = true;
  document.querySelector('#response-closed').hidden = false;
}

const signature = document.querySelector('#signature');
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  signature.classList.add('will-stamp');
  const stamps = new IntersectionObserver(([entry], observer) => {
    if (entry.isIntersecting) {
      signature.classList.remove('will-stamp');
      signature.classList.add('is-stamping');
      observer.disconnect();
    }
  }, { threshold: 0.18 });
  stamps.observe(signature);
}
