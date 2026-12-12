const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const header = $('#site-header');
const progress = $('.reading-progress span');
const menuButton = $('.menu-toggle');
const nav = $('#primary-nav');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
  document.body.classList.toggle('nav-open', open);
}

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  setMenu(!open);
});

$$('#primary-nav a').forEach(link => link.addEventListener('click', () => {
  setMenu(false);
}));
addEventListener('resize', () => {
  if (innerWidth > 1080) setMenu(false);
});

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
  thyrsus: { title: 'The Thyrsus Range', copy: 'Mountains rise like a toppled cluster of giant grapes, their round summits separated by fertile valleys. The most prestigious estates occupy the sheltered floors, where rich soil and reflected warmth produce legendary harvests.', alt: '6,730 m', feature: 'Grape peaks' },
  oak: { title: 'The Whispering North', copy: 'Chartered forests of Whispering Oak stretch beneath permanent violet twilight. Foresters travel by resonant footbridges and replant three saplings for every mature tree selected for a barrel or rover shell.', alt: '61° north', feature: 'Singing timber' },
  drylands: { title: 'The Dry-Lander Frontier', copy: 'Wind-carved settlements cling to mineral ridges beyond the vineyard provinces. Their citizens quarry stone, engineer water systems, and maintain a proud culture outside the Purple Ascendancy’s estate economy.', alt: '310 mm rain', feature: 'Rock settlements' },
  quartz: { title: 'The Helian Quartz Seam', copy: 'Sun-Crushed Quartz breaks through the soil in golden crystalline reefs. Protected extraction sites store daylight for terrace heating, frost defenses, roads, and the quiet warmth of winter homes.', alt: '43°C stored', feature: 'Solar crystal' },
  revel: { title: 'Revel Square', copy: 'The largest settlement on the Vitis Crown surrounds a stadium-sized harvest vat. During the Great Stomp, its avenues become music routes; on ordinary days, markets trade estate goods, archive copies, and bronze seed coins.', alt: '840,000', feature: 'Festival capital' }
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

const weatherStates = {
  clear: ['ATMOSPHERE · CLEAR', 'Clear Skies', 'A calm violet sky reveals the golden cloud belts above the terraces. Travel and harvest work proceed without restriction.'],
  yeast: ['ALERT · GOLDEN TURBULENCE', 'Yeast Storm', 'Airborne yeast sweeps across the vineyards. Crews seal trellises and breathing vents while travel pauses beyond protected roads.'],
  fog: ['ADVISORY · LOW VISIBILITY', 'Fermentation Fog', 'Sweet purple mist fills the valleys. Bronze guide-bells and luminous doorway paint become the safest way home.'],
  spore: ['WATCH · CULTURE FALL', 'Spore Snow', 'White and lavender spores settle over dormant rows. Beautiful at dawn, they must be swept away before the thaw.']
};

const particleField = $('.weather-particles');
if (particleField) {
  for (let i = 0; i < 24; i += 1) {
    const particle = document.createElement('i');
    particle.style.left = `${(i * 37) % 96}%`;
    particle.style.top = `${(i * 53) % 88}%`;
    particle.style.animationDelay = `${-(i % 9) * .55}s`;
    particleField.append(particle);
  }
}

function setWeather(id) {
  const [code, title, description] = weatherStates[id];
  const viewport = $('#weather-viewport');
  viewport.className = `weather-viewport ${id}`;
  $('#weather-code').textContent = code;
  $('#weather-title').textContent = title;
  $('#weather-description').textContent = description;
  $$('[data-weather]').forEach(button => {
    const active = button.dataset.weather === id;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  $$('.weather-card').forEach(card => {
    const active = card.dataset.season === id;
    card.classList.toggle('active', active);
    card.setAttribute('aria-pressed', String(active));
  });
}
$$('[data-weather]').forEach(button => button.addEventListener('click', () => setWeather(button.dataset.weather)));
$$('.weather-card').forEach(button => button.addEventListener('click', () => setWeather(button.dataset.season)));
setWeather('clear');

const sacredSeasons = {
  planting: ['❧', 'Planting', 'Renewal and hope', 'Families press the first seeds into shared soil and garland their doors with new shoots.', 'The Lantern Sowing fills the terraces with small gold lights and hopeful songs.'],
  pruning: ['✂', 'Pruning', 'Sacrifice and discipline', 'Citizens name one habit to release, then cut a matching ribbon from the communal vine.', 'The Quiet Shears procession honors careful choices with bells rung only once.'],
  crushing: ['●', 'Crushing', 'Cooperation and abundance', 'Neighbors work the harvest vats in synchronized steps and share the first pressed fruit.', 'The Great Stomp joins every district in music, color, and friendly rhythmic competition.'],
  fermentation: ['◐', 'Fermentation', 'Silence, patience, and reflection', 'Homes dim their lamps, letters are written to future selves, and cellars remain undisturbed.', 'Winter Vigil gathers families for stories beside softly humming Whispering Oak barrels.'],
  uncorking: ['✦', 'Uncorking', 'Celebration, music, and renewal', 'Sealed letters are reopened and the first spring vintage is shared across household boundaries.', 'The Festival of Open Doors fills streets with music, flowers, and community tables.']
};
function selectSacredSeason(id) {
  const [symbol, title, meaning, tradition, celebration] = sacredSeasons[id];
  $('#sacred-symbol').textContent = symbol;
  $('#sacred-title').textContent = title;
  $('#sacred-meaning').textContent = meaning;
  $('#sacred-tradition').textContent = tradition;
  $('#sacred-celebration').textContent = celebration;
  $$('.sacred-stage').forEach(el => {
    const active = el.dataset.sacred === id;
    el.classList.toggle('active', active);
    el.setAttribute('aria-pressed', String(active));
  });
  $$('[data-tenet]').forEach(el => {
    const active = el.dataset.tenet === id;
    el.classList.toggle('active', active);
    el.setAttribute('aria-pressed', String(active));
  });
}
$$('.sacred-stage').forEach(button => button.addEventListener('click', () => selectSacredSeason(button.dataset.sacred)));
$$('.sacred-stage').forEach(el => el.setAttribute('aria-pressed', String(el.classList.contains('active'))));
$$('.tenet-list button').forEach(button => button.addEventListener('click', () => selectSacredSeason(button.dataset.tenet)));
$$('[data-tenet]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tenet === 'planting')));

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
  $$('.academy-step').forEach(el => {
    const active = el === button;
    el.classList.toggle('active', active);
    el.setAttribute('aria-pressed', String(active));
  });
  $('.track-line span').style.width = `${10 + index * 30}%`;
  const [mark, title, copy] = lessons[button.dataset.lesson];
  $('#lesson-mark').textContent = mark;
  $('#lesson-title').textContent = title;
  $('#lesson-copy').textContent = copy;
}));
$$('.academy-step').forEach(button => button.setAttribute('aria-pressed', String(button.classList.contains('active'))));

const accord = {
  vintage: ['The Vintage Calendar', 'Agriculture sets the rhythm of public power.'],
  dry: ['The Dry-Landers', 'Rocky exile exposes the Ascendancy’s inequality.'],
  coin: ['Bronze Seed Coins', 'Heavy currency carries a petrified grape seed.']
};
$$('.accord-ring').forEach(button => button.addEventListener('click', () => {
  $$('.accord-ring').forEach(el => {
    const active = el === button;
    el.classList.toggle('active', active);
    el.setAttribute('aria-pressed', String(active));
  });
  const [title, copy] = accord[button.dataset.body];
  $('#accord-title').textContent = title;
  $('#accord-copy').textContent = copy;
}));
$$('.accord-ring').forEach(button => button.setAttribute('aria-pressed', String(button.classList.contains('active'))));

const symposiumResponses = {
  tradition: 'Your strongest point is that generations of land stewardship create rare practical knowledge. Your weakness is assuming expertise automatically creates a right to rule; address citizens whose work sustains the planet without owning vines.',
  reform: 'Your moral principle is clear: citizenship should not depend on property. Strengthen the case by explaining how a representative government would still make fast, technically informed decisions during storms, blight, and The Crush.',
  balance: 'You recognize that expertise and equal voice solve different problems. The risk is complexity: explain who settles disputes between an agricultural council and an elected assembly when their decisions conflict.'
};
$$('[data-argument]').forEach(button => button.addEventListener('click', () => {
  $$('[data-argument]').forEach(el => {
    const active = el === button;
    el.classList.toggle('active', active);
    el.setAttribute('aria-pressed', String(active));
  });
  $('#professor-response').querySelector('p').textContent = symposiumResponses[button.dataset.argument];
}));
$$('[data-argument]').forEach(button => button.setAttribute('aria-pressed', 'false'));

const creatureProfiles = {
  wyrm: ['ϟ', 'CELLAR GUARDIAN', 'Cellar Wyrm', 'A ferret-sized dragon with copper scales, velvet ears, and an ember-warm tail.', 'Underground aging caves and the warm hoops of old barrels.', 'Curious, territorial around chosen barrels, and fond of toasted walnuts.', 'Protects vintages by eating wood-boring pests.', 'A sleeping wyrm changes its scale color to match the barrel it guards.'],
  nectar: ['✣', 'NOCTURNAL POLLINATOR', 'Nectar Moth', 'A broad-winged moth with velvet plum wings and silver-gold pollen along its antennae.', 'Night-blooming vineyards, especially sheltered mountain valleys.', 'Migrates between flowering rows and releases luminous dust with every wingbeat.', 'Pollinates rare nocturnal vines and helps growers predict flowering cycles.', 'A coordinated flock can trace the shape of a constellation above a healthy estate.'],
  dusk: ['✦', 'DOMESTIC COMPANION', 'Dusk Moth', 'A palm-sized moth whose translucent wings glow amber, violet, or soft cream.', 'Estate homes, courtyard gardens, and lantern alcoves.', 'Follows familiar voices, sleeps in groups, and brightens when excited.', 'Serves as a living household lantern and beloved family companion.', 'Dusk Moths recognize songs more reliably than names.'],
  hound: ['●', 'VINEYARD WORKER', 'Truffle Hound', 'A low, sturdy canine with wide paws, a velvet nose, and weatherproof burgundy fur.', 'Terraced vineyards, estate kennels, and forest-edge truffle grounds.', 'Methodically inspects soil and leaves, then celebrates discoveries with spectacular snores.', 'Detects rot, fungal disease, spoiled fruit, and hidden truffles before people can.', 'Veteran hounds can identify which row is unhealthy while riding past in a Barrel Rover.']
};

function showCreature(id, moveFocus = false) {
  const [mark, creatureClass, name, appearance, habitat, behavior, role, fact] = creatureProfiles[id];
  $('#creature-mark').textContent = mark;
  $('#creature-class').textContent = creatureClass;
  $('#creature-name').textContent = name;
  $('#creature-appearance').textContent = appearance;
  $('#creature-habitat').textContent = habitat;
  $('#creature-behavior').textContent = behavior;
  $('#creature-role').textContent = role;
  $('#creature-fact').textContent = fact;
  $$('[data-creature]').forEach(card => {
    const active = card.dataset.creature === id;
    card.classList.toggle('active', active);
    card.setAttribute('aria-pressed', String(active));
  });
  if (moveFocus) $('#bestiary-profile').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
}
$$('[data-creature]').forEach(card => {
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-controls', 'bestiary-profile');
  const select = () => showCreature(card.dataset.creature, true);
  card.addEventListener('click', select);
  card.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); }
  });
});
showCreature('wyrm');

const figureProfiles = {
  merlot: {
    era: 'THE RESONANT ERA · 4760–PRESENT',
    name: 'Maestro Merlot',
    description: 'Composer, acoustic researcher, and creator of the forty-nine-glass vintage harmonica.',
    achievements: ['Founded the Conservatory of Resonant Cellars.', 'Composed the ceremonial Uncorking Suite.', 'Mapped the natural chords of Whispering Oak.'],
    quote: '“A vintage remembers the room in which it learned to sing.”'
  },
  swift: {
    era: 'THE CLEAR-CUP ERA · 4774–PRESENT',
    name: 'Sommela Swift',
    description: 'Cellar archivist turned independent critic, famous for blind tastings and uncompromising public reviews.',
    achievements: ['Exposed the counterfeit Ember Vintage scandal.', 'Created the public Clear-Cup tasting standard.', 'Opened review archives to Dry-Lander cooperatives.'],
    quote: '“Prestige is the label. Memory is the proof.”'
  }
};
$$('[data-figure]').forEach(button => button.addEventListener('click', () => {
  const profile = figureProfiles[button.dataset.figure];
  $('#figure-era').textContent = profile.era;
  $('#figure-name').textContent = profile.name;
  $('#figure-description').textContent = profile.description;
  $('#figure-achievements').replaceChildren(...profile.achievements.map(item => {
    const li = document.createElement('li');
    li.textContent = item;
    return li;
  }));
  $('#figure-quote').textContent = profile.quote;
  $$('[data-figure]').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
  $('#figure-profile').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
}));
$$('[data-figure]').forEach(button => {
  button.setAttribute('aria-controls', 'figure-profile');
  button.setAttribute('aria-pressed', 'false');
});

const destinations = {
  estates: ['Vineyard estates', 'Walk the Vitis Crown terraces, meet a multigenerational estate family, and finish in a lamp-lit tasting courtyard.'],
  mountains: ['Grape mountains', 'Cross a Thyrsus Range pass among rounded grape peaks and descend by Barrel Rover through sheltered valleys.'],
  archives: ['Cellar Archives', 'Study climate-kept records beneath the city, then attend an evening Symposium demonstration.'],
  stomp: ['Great Stomp', 'Join a neighborhood rhythm team at Revel Square and follow the closing harvest procession.'],
  cloud: ['Cloud-Tasting', 'Rise at golden hour for fig, spice, and wildflower vapors above the wine-dark sea.'],
  forest: ['Northern forests', 'Follow a chartered trail through Whispering Oak groves and listen for mature trees beginning to hum.']
};
$('#generate-itinerary').addEventListener('click', () => {
  const selected = $$('.destination-grid input:checked').map(input => input.value);
  const output = $('#itinerary-output');
  if (!selected.length) {
    output.innerHTML = '<span>Choose your first destination</span><p>Select at least one place so the archive can build a route.</p>';
    return;
  }
  const days = selected.map((id, index) => `<div><strong>DAY ${String(index + 1).padStart(2, '0')}</strong><span><b>${destinations[id][0]}.</b> ${destinations[id][1]}</span></div>`).join('');
  output.innerHTML = `<span>${selected.length}-day Dionysian field itinerary</span><p>Routes begin after the morning weather bells and adapt automatically during atmospheric events.</p><div class="itinerary-days">${days}</div>`;
});

const tourSteps = [
  {
    title: 'Introduction',
    targets: ['home'],
    script: 'Welcome to Dionysus, a planet unlike any other in the galaxy. Ruby-colored oceans stretch beneath mountains shaped like enormous grapes, while golden cloud belts drift around a world cultivated for thousands of years. Here, the vineyard is more than agriculture. It is a compass, a calendar, and the rhythm by which an entire civilization understands its place in the universe.'
  },
  {
    title: 'Geography',
    targets: ['geography'],
    script: 'From orbit, Dionysus appears painted in wine and violet stone. The Amaranth Sea stains its coasts ruby red, while the rounded peaks of the Thyrsus Range shelter fertile valleys. To the north, Whispering Oak forests hum beneath permanent twilight. Beyond the estates lie Dry-Lander settlements, golden quartz seams, and Revel Square, the festival capital of the Vitis Crown.'
  },
  {
    title: 'Weather',
    targets: ['climate'],
    script: 'The atmosphere of Dionysus behaves almost like a living organism. Yeast Storms turn daylight amber and force growers to seal their vines. Fermentation Fog fills valleys with sweet purple mist, leaving bells to guide travelers home. Then comes Spore Snow, a beautiful lavender fall that must be cleared before it awakens unwanted cultures. Every forecast can reshape a harvest.'
  },
  {
    title: 'Society and Pets',
    targets: ['society'],
    script: 'Dionysian society grows around the multigenerational estate. Grandparents preserve old methods, adults direct cultivation, and children learn each terrace by working beside them. Families share their homes with luminous Dusk Moths, gentle companions that serve as living lanterns, and Truffle Hounds, whose extraordinary noses detect disease beneath soil and leaves long before human senses can.'
  },
  {
    title: 'Education',
    targets: ['education'],
    script: 'Knowledge on Dionysus must survive public challenge. Students study history in underground Cellar Archives, experiment with living chemistry, and complete field practicums among working communities. Their defining trial is the Symposium Exam: a formal banquet where each scholar defends a thesis before professors and peers. The finest answer is not simply persuasive; it must recognize the cost of its own argument.'
  },
  {
    title: 'Government and Economy',
    targets: ['government'],
    script: 'Power belongs to the Purple Ascendancy, an aristocracy built upon vineyard ownership and inherited prestige. Its great estates control trade, law, and the agricultural calendar. Commerce moves through heavy bronze coins cast around petrified grape seeds. Yet beyond the prosperous valleys, Dry-Lander communities reveal the system’s inequality, asking whether cultivation should grant one citizen greater authority than another.'
  },
  {
    title: 'Cuisine',
    targets: ['cuisine'],
    script: 'At a Dionysian table, food is served for conversation rather than ceremony alone. Aged cheeses, crusty breads, olives, pistachios, walnuts, and honey surround slow-braised festival dishes fragrant with winter herbs. Meals are shared family-style, often stretching late into the evening beneath glowing moth light. Here, settling a disagreement usually begins by making room for one more plate.'
  },
  {
    title: 'Transportation',
    targets: ['transportation'],
    script: 'Steep terraces demand an unusual machine: the Barrel Rover. Built like an enormous oak cask, its ribbed wheels grip narrow paths while a suspended cabin remains level inside. During harvest, decorated rovers travel in convoys carrying workers, tools, and precious fruit. Their bells echo from slope to slope, announcing that the annual Crush has begun.'
  },
  {
    title: 'Belief System',
    targets: ['beliefs'],
    script: 'Spiritual life follows five Sacred Seasons. Planting represents renewal; Pruning teaches disciplined sacrifice; Crushing celebrates cooperation; Fermentation invites silence and reflection; and Uncorking returns the world to music. These are not distant religious ideas. They guide household customs, public festivals, architecture, and the belief that patience can transform both a vintage and a person.'
  },
  {
    title: 'Natural Resources',
    targets: ['resources'],
    script: 'Two materials sustain Dionysian technology. Whispering Oak becomes barrels, bridges, and rover shells, producing a low chord when a vintage reaches maturity. Sun-Crushed Quartz absorbs daylight and releases warmth after dusk. Buried beneath terraces and roads, it protects vines from frost and heats winter homes, turning captured sunlight into both infrastructure and political wealth.'
  },
  {
    title: 'Activities',
    targets: ['activities'],
    script: 'Visitors discover Dionysus through movement. At the Great Stomp, thousands crush grapes in stadium-sized vats while neighborhood teams follow accelerating rhythms. Above the vineyards, Cloud-Tasting balloons drift through layers of fragrant atmosphere: fig in the valleys, toasted spice over the terraces, and wildflower near the northern forest. One experience shakes the ground; the other barely disturbs the sky.'
  },
  {
    title: 'Creatures and Famous Figures',
    targets: ['creatures', 'legends'],
    script: 'Our final stop belongs to the lives that became legend. Cellar Wyrms guard barrels, Nectar Moths pollinate moonlit vines, and working hounds protect the harvest. Maestro Merlot turns resonant glass into music said to change a vintage, while critic Sommela Swift can transform an estate’s future with a single review. On Dionysus, nature, art, and reputation are never far apart.'
  }
];

const tourLaunch = $('#tour-launch');
const tourPanel = $('#guided-tour');
const tourSpeechAvailable = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const tourSynth = tourSpeechAvailable ? window.speechSynthesis : null;
let tourIndex = 0;
let tourVoice = null;
let tourUtterance = null;
let tourAudioMode = false;
let tourMuted = false;

function chooseTourVoice() {
  if (!tourSpeechAvailable) return;
  const voices = tourSynth.getVoices();
  const english = voices.filter(voice => voice.lang.toLowerCase().startsWith('en'));
  tourVoice = english.find(voice => voice.localService && /samantha|daniel|serena|alex|google|microsoft/i.test(voice.name))
    || english.find(voice => voice.localService)
    || english[0]
    || voices[0]
    || null;
}
chooseTourVoice();
if (tourSpeechAvailable) {
  if (typeof tourSynth.addEventListener === 'function') tourSynth.addEventListener('voiceschanged', chooseTourVoice);
  else tourSynth.onvoiceschanged = chooseTourVoice;
}

function setTourStatus(message, speaking = false) {
  $('#tour-audio-status').textContent = message;
  tourPanel.classList.toggle('tour-speaking', speaking);
  $('#tour-play').classList.toggle('active', speaking);
}

function cancelTourSpeech(message = 'Narration stopped') {
  if (tourSpeechAvailable) tourSynth.cancel();
  tourUtterance = null;
  setTourStatus(message);
}

function speakTourStep() {
  if (!tourSpeechAvailable) {
    setTourStatus('Speech unavailable · text guide active');
    return;
  }
  if (tourMuted) {
    setTourStatus('Narration muted');
    return;
  }
  stopArchivePulse();
  tourSynth.cancel();
  tourUtterance = new SpeechSynthesisUtterance(tourSteps[tourIndex].script);
  if (tourVoice) tourUtterance.voice = tourVoice;
  tourUtterance.rate = .94;
  tourUtterance.pitch = .96;
  tourUtterance.onstart = () => setTourStatus(`Playing · ${tourVoice?.name || 'device voice'}`, true);
  tourUtterance.onend = () => {
    tourUtterance = null;
    setTourStatus('Narration complete');
  };
  tourUtterance.onerror = event => {
    tourUtterance = null;
    if (event.error !== 'canceled' && event.error !== 'interrupted') setTourStatus('Audio unavailable · text guide active');
  };
  tourSynth.speak(tourUtterance);
}

function updateTourStep(scroll = true) {
  const step = tourSteps[tourIndex];
  $('#tour-title').textContent = step.title;
  $('#tour-script').textContent = step.script;
  $('#tour-counter').textContent = `${tourIndex + 1} / ${tourSteps.length}`;
  $('#tour-progress-bar').style.width = `${((tourIndex + 1) / tourSteps.length) * 100}%`;
  $('#tour-previous').disabled = tourIndex === 0;
  $('#tour-next').textContent = tourIndex === tourSteps.length - 1 ? 'Finish Tour' : 'Next Section';
  $$('.tour-focus').forEach(section => section.classList.remove('tour-focus'));
  step.targets.forEach(id => document.getElementById(id)?.classList.add('tour-focus'));
  if (scroll) document.getElementById(step.targets[0])?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
}

function moveTour(direction) {
  if (direction > 0 && tourIndex === tourSteps.length - 1) {
    closeTour();
    return;
  }
  const continueAudio = tourAudioMode && !tourMuted;
  cancelTourSpeech('Text guide ready');
  tourIndex = Math.max(0, Math.min(tourSteps.length - 1, tourIndex + direction));
  updateTourStep();
  if (continueAudio) speakTourStep();
}

function openTour() {
  tourIndex = 0;
  tourAudioMode = false;
  tourPanel.hidden = false;
  tourLaunch.hidden = true;
  updateTourStep();
  setTourStatus(tourSpeechAvailable ? 'Press Play for narration' : 'Speech unavailable · text guide active');
  $('#tour-close').focus({ preventScroll: true });
}

function closeTour() {
  tourAudioMode = false;
  cancelTourSpeech('Tour closed');
  $$('.tour-focus').forEach(section => section.classList.remove('tour-focus'));
  tourPanel.hidden = true;
  tourLaunch.hidden = false;
  tourLaunch.focus({ preventScroll: true });
}

tourLaunch.addEventListener('click', openTour);
$('#tour-close').addEventListener('click', closeTour);
$('#tour-next').addEventListener('click', () => moveTour(1));
$('#tour-previous').addEventListener('click', () => moveTour(-1));
$('#tour-play').addEventListener('click', () => {
  tourAudioMode = true;
  speakTourStep();
});
$('#tour-pause').addEventListener('click', () => {
  if (tourSpeechAvailable && tourSynth.speaking && !tourSynth.paused) {
    tourSynth.pause();
    setTourStatus('Narration paused');
  }
});
$('#tour-resume').addEventListener('click', () => {
  if (tourSpeechAvailable && tourSynth.paused) {
    tourSynth.resume();
    setTourStatus(`Playing · ${tourVoice?.name || 'device voice'}`, true);
  } else if (tourAudioMode && !tourMuted) {
    speakTourStep();
  }
});
$('#tour-stop').addEventListener('click', () => {
  tourAudioMode = false;
  cancelTourSpeech();
});
$('#tour-mute').addEventListener('click', event => {
  tourMuted = !tourMuted;
  event.currentTarget.setAttribute('aria-pressed', String(tourMuted));
  event.currentTarget.textContent = tourMuted ? 'Unmute' : 'Mute';
  if (tourMuted) cancelTourSpeech('Narration muted');
  else setTourStatus('Narration ready');
});
if (!tourSpeechAvailable) {
  $$('#tour-play, #tour-pause, #tour-resume, #tour-stop, #tour-mute').forEach(button => {
    button.disabled = true;
    button.title = 'Speech synthesis is not available on this device';
  });
}
addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!tourPanel.hidden) closeTour();
  else if (menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});
addEventListener('pagehide', () => {
  if (tourSpeechAvailable) tourSynth.cancel();
  stopArchivePulse();
});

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
const AudioEngine = window.AudioContext || window.webkitAudioContext;
storyButton.setAttribute('aria-pressed', 'false');
if (!AudioEngine) {
  storyButton.disabled = true;
  storyButton.title = 'Web Audio is not available on this device';
}

function stopArchivePulse() {
  clearInterval(pulseTimer);
  storyButton.classList.remove('playing');
  storyButton.setAttribute('aria-pressed', 'false');
  storyButton.querySelector('span').textContent = 'Hear a cellar tone';
}

storyButton.addEventListener('click', () => {
  if (!AudioEngine) return;
  if (storyButton.classList.contains('playing')) {
    stopArchivePulse();
    return;
  }
  cancelTourSpeech('Narration stopped for cellar tone');
  tourAudioMode = false;
  storyButton.classList.add('playing');
  storyButton.setAttribute('aria-pressed', 'true');
  storyButton.querySelector('span').textContent = 'Archive pulse playing';
  audioContext ||= new AudioEngine();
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
