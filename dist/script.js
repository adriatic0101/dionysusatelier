const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const header = $('#site-header');
const progress = $('.reading-progress span');
const menuButton = $('.menu-toggle');
const nav = $('#primary-nav');

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  nav.classList.toggle('open', !open);
});

$$('#primary-nav a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

function updateScrollUI() {
  const top = window.scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  header.classList.toggle('scrolled', top > 24);
  progress.style.width = `${max ? (top / max) * 100 : 0}%`;
}
addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
$$('.reveal').forEach(el => revealObserver.observe(el));

const sections = $$('[data-nav]');
const navLinks = $$('#primary-nav a');
const navObserver = new IntersectionObserver(entries => {
  const visible = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (!visible) return;
  navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${visible.target.id}`));
}, { rootMargin: '-25% 0px -55%', threshold: [0, .2, .5] });
sections.forEach(section => navObserver.observe(section));

// A lightweight, responsive starfield—no image requests and no external runtime dependency.
const canvas = $('#starfield');
const ctx = canvas.getContext('2d');
let stars = [];
let pointer = { x: 0, y: 0 };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function sizeStars() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  canvas.style.width = `${innerWidth}px`;
  canvas.style.height = `${innerHeight}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const count = Math.min(240, Math.floor(innerWidth * innerHeight / 5800));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.4 + .2,
    a: Math.random() * .65 + .18,
    phase: Math.random() * 6.28,
    depth: Math.random() * .8 + .2
  }));
}

function paintStars(time = 0) {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  stars.forEach(star => {
    const twinkle = reducedMotion ? 1 : .76 + Math.sin(time * .001 + star.phase) * .24;
    const x = star.x + pointer.x * star.depth * 9;
    const y = star.y + pointer.y * star.depth * 6;
    ctx.beginPath();
    ctx.fillStyle = `rgba(247,233,206,${star.a * twinkle})`;
    ctx.arc(x, y, star.r, 0, Math.PI * 2);
    ctx.fill();
  });
  if (!reducedMotion) requestAnimationFrame(paintStars);
}
addEventListener('resize', sizeStars);
addEventListener('pointermove', event => {
  pointer.x = (event.clientX / innerWidth - .5);
  pointer.y = (event.clientY / innerHeight - .5);
}, { passive: true });
sizeStars();
paintStars();

const regionData = {
  vitis: { title: 'The Vitis Crown', copy: 'A northern wreath of terraced highlands where grape-shaped peaks gather warm cloudfall. Root bridges connect villages across violet ravines.', alt: '4,280 m', feature: 'Gold loam' },
  amaranth: { title: 'The Amaranth Sea', copy: 'A mineral-rich ocean whose crimson currents are cultivated like fields. Floating kelp vineyards migrate with the twin moons.', alt: '−9,100 m', feature: 'Wine brine' },
  thyrsus: { title: 'The Thyrsus Range', copy: 'A young volcanic spine wrapped in silver forest. Resonant caverns beneath the peaks power cities with the vibration of wind.', alt: '6,730 m', feature: 'Violet basalt' }
};
$$('[data-region]').forEach(control => control.addEventListener('click', () => {
  const id = control.dataset.region;
  const data = regionData[id];
  $('#region-title').textContent = data.title;
  $('#region-copy').textContent = data.copy;
  $('#region-alt').textContent = data.alt;
  $('#region-feature').textContent = data.feature;
  $$('[data-region]').forEach(el => el.classList.toggle('active', el.dataset.region === id));
}));

const seasons = {
  rise: ['✦', 'The Golden Rise', 'Warm auroras wake dormant vines; dawn rain tastes faintly of citrus mineral.'],
  veil: ['◐', 'The Velvet Veil', 'Purple cloud belts soften both suns, drawing perfume and color into the fruit.'],
  feast: ['●', 'The Great Feast', 'Warm nights and bright tides begin the harvest; every city opens its communal table.'],
  still: ['❋', 'The Silver Still', 'Frost traces the terraces in starlike lace while roots exchange nutrients underground.']
};
$$('.season-node').forEach(button => button.addEventListener('click', () => {
  $$('.season-node').forEach(el => el.classList.remove('active'));
  button.classList.add('active');
  const [glyph, title, copy] = seasons[button.dataset.season];
  $('#season-glyph').textContent = glyph;
  $('#season-title').textContent = title;
  $('#season-copy').textContent = copy;
}));

const lessons = {
  seed: ['SEED / 01', 'Wonder before answers', 'Children learn through sensory walks, star stories, pattern games, and caring for a shared plot. Questions are recorded before solutions are offered.'],
  tend: ['TEND / 02', 'Practice through stewardship', 'Learners rotate through kitchens, laboratories, orchestras, and water gardens. Every concept is applied to a living system.'],
  vintage: ['VINTAGE / 03', 'Choose a contribution', 'Students apprentice across three disciplines and complete a public work judged by its usefulness, beauty, and seven-year impact.'],
  return: ['RETURN / 04', 'Teach what transformed you', 'Citizens return to a Lyceum every seventh year to exchange new knowledge and mentor the next growing cohort.']
};
$$('.academy-step').forEach((button, index) => button.addEventListener('click', () => {
  $$('.academy-step').forEach(el => el.classList.remove('active'));
  button.classList.add('active');
  $('.track-line span').style.width = `${10 + index * 30}%`;
  const [mark, title, copy] = lessons[button.dataset.lesson];
  $('#lesson-mark').textContent = mark;
  $('#lesson-title').textContent = title;
  $('#lesson-copy').textContent = copy;
}));

const accord = {
  keepers: ['Keepers of Memory', 'Historians test each proposal against precedent.'],
  voices: ['Assembly of Voices', 'Citizens deliberate through local and planetary councils.'],
  roots: ['Council of Roots', 'Ecologists represent watersheds, species, and future harvests.']
};
$$('.accord-ring').forEach(button => button.addEventListener('click', () => {
  $$('.accord-ring').forEach(el => el.classList.remove('active'));
  button.classList.add('active');
  const [title, copy] = accord[button.dataset.body];
  $('#accord-title').textContent = title;
  $('#accord-copy').textContent = copy;
}));

const toast = $('.toast');
let toastTimer;
$$('[data-toast]').forEach(button => button.addEventListener('click', () => {
  clearTimeout(toastTimer);
  toast.textContent = button.dataset.toast;
  toast.classList.add('show');
  button.textContent = 'Added to field log';
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}));

let audioContext;
let pulseTimer;
const storyButton = $('#story-button');
storyButton.addEventListener('click', () => {
  const playing = storyButton.classList.toggle('playing');
  storyButton.querySelector('span').textContent = playing ? 'Archive pulse playing' : 'Hear the archive pulse';
  clearInterval(pulseTimer);
  if (!playing) return;
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  const chime = () => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(174, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(261.6, audioContext.currentTime + 1.4);
    gain.gain.setValueAtTime(.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.06, audioContext.currentTime + .12);
    gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + 1.8);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 1.85);
  };
  chime();
  pulseTimer = setInterval(chime, 2400);
});
