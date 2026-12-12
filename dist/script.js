const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const header = $('#site-header');
const progress = $('.reading-progress span');
const menuButton = $('.menu-toggle');
const nav = $('#primary-nav');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  if (!reducedMotion) {
    const heroProgress = Math.min(1, top / Math.max(innerHeight, 1));
    $('.planet-wrap').style.transform = `translate3d(0, ${heroProgress * 72}px, ${heroProgress * -55}px) rotate(${heroProgress * 4}deg)`;
    $('.hero-copy').style.transform = `translate3d(0, ${heroProgress * 34}px, 0)`;
  }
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
    const y = (star.y + time * .002 * star.depth) % innerHeight + pointer.y * star.depth * 6;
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

const panorama = $('.panorama');
if (panorama && !reducedMotion) {
  panorama.addEventListener('pointermove', event => {
    const rect = panorama.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    $('.pano-mountains', panorama).style.transform = `translate3d(${x * -14}px, ${y * -8}px, 0)`;
    $('.pano-vines', panorama).style.transform = `translate3d(${x * -25}px, ${y * -11}px, 0)`;
    $('.pano-estate', panorama).style.transform = `translate3d(${x * -32}px, ${y * -15}px, 0)`;
  });
  panorama.addEventListener('pointerleave', () => {
    $$('.pano-mountains, .pano-vines, .pano-estate', panorama).forEach(el => { el.style.transform = ''; });
  });
}

$$('.feature-card').forEach(card => {
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-pressed', 'false');
  const toggle = () => {
    const active = card.classList.toggle('active');
    card.setAttribute('aria-pressed', String(active));
  };
  card.addEventListener('click', toggle);
  card.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(); }
  });
});

const regionData = {
  vitis: { title: 'The Vitis Crown', copy: 'Terraced vineyards climb this northern wreath of rolling hills step by careful step. Settlements perch above the crop line, leaving every sunny slope for cultivation and linking presses, homes, and markets with narrow stone stairs.', alt: '4,280 m', feature: 'Estate valleys' },
  amaranth: { title: 'The Amaranth Sea', copy: 'This enormous ocean shifts from ruby red along colorful coasts to deep violet in open water. Port cities are built on high stone quays, where salt-wine tides shape cuisine, trade, and the calendar of every coastal family.', alt: '−9,100 m', feature: 'Ruby coast' },
  thyrsus: { title: 'The Thyrsus Range', copy: 'Mountains rise like a toppled cluster of giant grapes, their round summits separated by fertile valleys. The most prestigious estates occupy the sheltered floors, where rich soil and reflected warmth produce legendary harvests.', alt: '6,730 m', feature: 'Grape peaks' }
};
$$('[data-region]').forEach(control => control.addEventListener('click', () => {
  const id = control.dataset.region;
  const data = regionData[id];
  $('#region-title').textContent = data.title;
  $('#region-copy').textContent = data.copy;
  $('#region-alt').textContent = data.alt;
  $('#region-feature').textContent = data.feature;
  $$('[data-region]').forEach(el => {
    const active = el.dataset.region === id;
    el.classList.toggle('active', active);
    el.setAttribute('aria-pressed', String(active));
  });
}));
$$('[data-region]').forEach(el => el.setAttribute('aria-pressed', String(el.classList.contains('active'))));

const seasons = {
  yeast: ['✦', 'Yeast Storms', 'Enormous airborne yeast clouds sweep across the vineyards, turning the sky golden-brown, clogging machinery, and disrupting exposed agriculture.'],
  fog: ['◐', 'Fermentation Fog', 'Dense, sweet-smelling purple mist fills the valleys during seasonal changes. Bells and luminous door paint guide people through near-zero visibility.'],
  spore: ['❋', 'Spore Snow', 'Delicate pale fungal spores fall like snow and coat vineyards, roofs, and streets. Beautiful at dawn, they must be swept away before unwanted cultures bloom.']
};
$$('.weather-card').forEach(button => button.addEventListener('click', () => {
  const paused = button.classList.toggle('paused');
  $$('.weather-card').forEach(el => {
    const active = el === button;
    el.classList.toggle('active', active);
    el.setAttribute('aria-pressed', String(active));
  });
  button.querySelector('u').textContent = paused ? 'Touch to resume the atmosphere' : {
    yeast: 'Touch to calm the storm', fog: 'Touch to still the mist', spore: 'Touch to pause the fall'
  }[button.dataset.season];
}));
$$('.weather-card').forEach(el => el.setAttribute('aria-pressed', String(el.classList.contains('active'))));

const sacredSeasons = {
  planting: ['❧', 'Planting', 'Renewal and hope'],
  pruning: ['✂', 'Pruning', 'Sacrifice and discipline'],
  crushing: ['●', 'Crushing', 'Cooperation and abundance'],
  fermentation: ['◐', 'Fermentation', 'Silence, patience, and reflection'],
  uncorking: ['✦', 'Uncorking', 'Celebration, music, and renewal']
};
function selectSacredSeason(id) {
  const [symbol, title, meaning] = sacredSeasons[id];
  $('#sacred-symbol').textContent = symbol;
  $('#sacred-title').textContent = title;
  $('#sacred-meaning').textContent = meaning;
  $$('.sacred-stage').forEach(el => {
    const active = el.dataset.sacred === id;
    el.classList.toggle('active', active);
    el.setAttribute('aria-pressed', String(active));
  });
}
$$('.sacred-stage').forEach(button => button.addEventListener('click', () => selectSacredSeason(button.dataset.sacred)));
$$('.sacred-stage').forEach(el => el.setAttribute('aria-pressed', String(el.classList.contains('active'))));
$$('.tenet-list button').forEach(button => button.addEventListener('click', () => selectSacredSeason(button.dataset.tenet)));

const oakOrb = $('.orb-oak');
if (oakOrb) {
  for (let i = 0; i < 4; i += 1) oakOrb.append(document.createElement('i'));
}

const lessons = {
  symposium: ['SYMPOSIUM / 01', 'A thesis served at table', 'Instead of sitting a silent written examination, students attend a formal academic banquet, defend a thesis, debate professors, and demonstrate calm intellectual poise. Wine is ceremonial at adult gatherings; younger students participate fully with nonalcoholic vineyard beverages.'],
  cellar: ['ARCHIVES / 02', 'History stored beside its vintage', 'Historical and scientific records rest in underground, climate-controlled Cellar Archives beside rare vintages. Scholars study an era through its documents and artifacts, then examine the bottles produced under the same weather, laws, and anxieties.'],
  alchemy: ['ALCHEMY / 03', 'Fermentation as future technology', 'Alchemical Fermentation combines chemistry, biology, preservation, and sustainable technology. Students use native plants and fermentation-related processes to develop useful materials, energy sources, and medicinal compounds.'],
  field: ['PRACTICUM / 04', 'Knowledge returned to the land', 'Students join an estate, archive, or Dry-Lander settlement and solve a real cultivation or preservation problem. Tradition earns respect, but evidence decides whether an idea survives.']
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
  vintage: ['The Vintage Calendar', 'Agriculture sets the rhythm of public power.'],
  dry: ['The Dry-Landers', 'Rocky exile exposes the Ascendancy’s inequality.'],
  coin: ['Bronze Seed Coins', 'Heavy currency carries a petrified grape seed.']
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
