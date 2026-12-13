const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const page = document.body.dataset.page || 'home';

// Shared navigation, progress, and reveal behavior.
const header = $('#site-header');
const menuButton = $('.menu-toggle');
const nav = $('#primary-nav');
const exploreMenu = $('.explore-menu');
const exploreToggle = $('.explore-toggle');
function setMenu(open) {
  menuButton?.setAttribute('aria-expanded', String(open));
  menuButton?.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav?.classList.toggle('open', open);
  document.body.classList.toggle('nav-open', open);
}
function setExplore(open) {
  exploreToggle?.setAttribute('aria-expanded', String(open));
  exploreMenu?.classList.toggle('open', open);
}
menuButton?.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
exploreToggle?.addEventListener('click', event => {
  event.stopPropagation();
  setExplore(exploreToggle.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('click', event => {
  if (!exploreMenu?.contains(event.target)) setExplore(false);
});
$$('#primary-nav a').forEach(link => link.addEventListener('click', () => setMenu(false)));
addEventListener('resize', () => { if (innerWidth > 1080) setMenu(false); });
function updateScrollUI() {
  const top = scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  header?.classList.toggle('scrolled', top > 24);
  const progress = $('.reading-progress span');
  if (progress) progress.style.width = `${max > 0 ? top / max * 100 : 0}%`;
  if (!reducedMotion) {
    const amount = Math.min(1, top / Math.max(innerHeight, 1));
    const planet = $('.planet-wrap');
    const heroCopy = $('.hero-copy');
    if (planet) planet.style.transform = `translate3d(0,${amount * 72}px,${amount * -55}px) rotate(${amount * 4}deg)`;
    if (heroCopy) heroCopy.style.transform = `translate3d(0,${amount * 34}px,0)`;
  }
}
addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();
if ('IntersectionObserver' in window && !reducedMotion) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: .1, rootMargin: '0px 0px -5% 0px' });
  $$('.reveal').forEach(element => observer.observe(element));
} else $$('.reveal').forEach(element => element.classList.add('visible'));

// Lightweight star fields for the home planet and every destination banner.
$$('#starfield, .page-stars').forEach(canvas => {
  const context = canvas.getContext('2d');
  let stars = [];
  let frame;
  const size = () => {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, rect.width * ratio);
    canvas.height = Math.max(1, rect.height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    stars = Array.from({ length: Math.min(220, Math.floor(rect.width * rect.height / 6200)) }, () => ({
      x: Math.random() * rect.width, y: Math.random() * rect.height, r: Math.random() * 1.25 + .2,
      alpha: Math.random() * .65 + .18, phase: Math.random() * 6.28
    }));
  };
  const paint = (time = 0) => {
    const rect = canvas.getBoundingClientRect();
    context.clearRect(0, 0, rect.width, rect.height);
    stars.forEach(star => {
      const glow = reducedMotion ? 1 : .78 + Math.sin(time * .001 + star.phase) * .22;
      context.beginPath(); context.fillStyle = `rgba(247,233,206,${star.alpha * glow})`;
      context.arc(star.x, (star.y + time * .002) % Math.max(rect.height, 1), star.r, 0, Math.PI * 2); context.fill();
    });
    if (!reducedMotion) frame = requestAnimationFrame(paint);
  };
  size(); paint(); addEventListener('resize', size);
  addEventListener('pagehide', () => cancelAnimationFrame(frame), { once: true });
});

const panorama = $('.panorama');
if (panorama && !reducedMotion) {
  panorama.addEventListener('pointermove', event => {
    const rect = panorama.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    const layers = [['.pano-mountains', -14, -8], ['.pano-vines', -25, -11], ['.pano-estate', -32, -15]];
    layers.forEach(([selector, dx, dy]) => { const layer = $(selector, panorama); if (layer) layer.style.transform = `translate3d(${x * dx}px,${y * dy}px,0)`; });
  });
  panorama.addEventListener('pointerleave', () => $$('.pano-mountains,.pano-vines,.pano-estate', panorama).forEach(el => { el.style.transform = ''; }));
}

$$('.feature-card').forEach(card => {
  card.tabIndex = 0; card.setAttribute('role', 'button'); card.setAttribute('aria-pressed', 'false');
  const toggle = () => { const active = card.classList.toggle('active'); card.setAttribute('aria-pressed', String(active)); };
  card.addEventListener('click', toggle);
  card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(); } });
});

const regionData = {
  vitis:['The Vitis Crown','Terraced vineyards climb this northern wreath of rolling hills step by careful step. Settlements perch above the crop line, leaving every sunny slope for cultivation and linking presses, homes, and markets with narrow stone stairs.','4,280 m','Estate valleys'],
  amaranth:['The Amaranth Sea','This enormous ocean shifts from ruby red along colorful coasts to deep violet in open water. Port cities are built on high stone quays, where salt-wine tides shape cuisine, trade, and the calendar of every coastal family.','−9,100 m','Ruby coast'],
  thyrsus:['The Thyrsus Range','Mountains rise like a toppled cluster of giant grapes, their round summits separated by fertile valleys. The most prestigious estates occupy the sheltered floors, where rich soil and reflected warmth produce legendary harvests.','6,730 m','Grape peaks'],
  oak:['The Whispering North','Chartered forests of Whispering Oak stretch beneath permanent violet twilight. Foresters travel by resonant footbridges and replant three saplings for every mature tree selected for a barrel or rover shell.','61° north','Singing timber'],
  drylands:['The Dry-Lander Frontier','Wind-carved settlements cling to mineral ridges beyond the vineyard provinces. Their citizens quarry stone, engineer water systems, and maintain a proud culture outside the Purple Ascendancy’s estate economy.','310 mm rain','Rock settlements'],
  quartz:['The Helian Quartz Seam','Sun-Crushed Quartz breaks through the soil in golden crystalline reefs. Protected extraction sites store daylight for terrace heating, frost defenses, roads, and the quiet warmth of winter homes.','43°C stored','Solar crystal'],
  revel:['Revel Square','The largest settlement on the Vitis Crown surrounds a stadium-sized harvest vat. During the Great Stomp, its avenues become music routes; on ordinary days, markets trade estate goods, archive copies, and bronze seed coins.','840,000','Festival capital']
};
$$('[data-region]').forEach(control => control.addEventListener('click', () => {
  const data = regionData[control.dataset.region]; if (!data) return;
  ['#region-title','#region-copy','#region-alt','#region-feature'].forEach((selector, index) => { const el = $(selector); if (el) el.textContent = data[index]; });
  $$('[data-region]').forEach(el => { const active = el.dataset.region === control.dataset.region; el.classList.toggle('active', active); el.setAttribute('aria-pressed', String(active)); });
}));
$$('[data-region]').forEach(el => el.setAttribute('aria-pressed', String(el.classList.contains('active'))));

const weatherStates = {
  clear:['ATMOSPHERE · CLEAR','Clear Skies','A calm violet sky reveals the golden cloud belts above the terraces. Travel and harvest work proceed without restriction.'],
  yeast:['ALERT · GOLDEN TURBULENCE','Yeast Storm','Airborne yeast sweeps across the vineyards. Crews seal trellises and breathing vents while travel pauses beyond protected roads.'],
  fog:['ADVISORY · LOW VISIBILITY','Fermentation Fog','Sweet purple mist fills the valleys. Bronze guide-bells and luminous doorway paint become the safest way home.'],
  spore:['WATCH · CULTURE FALL','Spore Snow','White and lavender spores settle over dormant rows. Beautiful at dawn, they must be swept away before the thaw.']
};
const particleField = $('.weather-particles');
if (particleField) for (let i=0;i<24;i+=1) { const p=document.createElement('i'); p.style.left=`${i*37%96}%`; p.style.top=`${i*53%88}%`; p.style.animationDelay=`${-(i%9)*.55}s`; particleField.append(p); }
function setWeather(id) {
  const data=weatherStates[id], viewport=$('#weather-viewport'); if (!data || !viewport) return;
  viewport.className=`weather-viewport ${id}`;
  ['#weather-code','#weather-title','#weather-description'].forEach((selector,index)=>{$(selector).textContent=data[index];});
  $$('[data-weather]').forEach(el=>{const active=el.dataset.weather===id;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});
  $$('.weather-card').forEach(el=>{const active=el.dataset.season===id;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});
}
$$('[data-weather]').forEach(button=>button.addEventListener('click',()=>setWeather(button.dataset.weather)));
$$('.weather-card').forEach(button=>button.addEventListener('click',()=>setWeather(button.dataset.season)));
if ($('#weather-viewport')) setWeather('clear');

const sacredSeasons={
  planting:['❧','Planting','Renewal and hope','Families press the first seeds into shared soil and garland their doors with new shoots.','The Lantern Sowing fills the terraces with small gold lights and hopeful songs.'],
  pruning:['✂','Pruning','Sacrifice and discipline','Citizens name one habit to release, then cut a matching ribbon from the communal vine.','The Quiet Shears procession honors careful choices with bells rung only once.'],
  crushing:['●','Crushing','Cooperation and abundance','Neighbors work the harvest vats in synchronized steps and share the first pressed fruit.','The Great Stomp joins every district in music, color, and friendly rhythmic competition.'],
  fermentation:['◐','Fermentation','Silence, patience, and reflection','Homes dim their lamps, letters are written to future selves, and cellars remain undisturbed.','Winter Vigil gathers families for stories beside softly humming Whispering Oak barrels.'],
  uncorking:['✦','Uncorking','Celebration, music, and renewal','Sealed letters are reopened and the first spring vintage is shared across household boundaries.','The Festival of Open Doors fills streets with music, flowers, and community tables.']
};
function selectSacred(id){const data=sacredSeasons[id];if(!data)return;['#sacred-symbol','#sacred-title','#sacred-meaning','#sacred-tradition','#sacred-celebration'].forEach((s,i)=>{$(s).textContent=data[i];});$$('.sacred-stage').forEach(el=>{const active=el.dataset.sacred===id;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});$$('[data-tenet]').forEach(el=>{const active=el.dataset.tenet===id;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});}
$$('.sacred-stage').forEach(button=>button.addEventListener('click',()=>selectSacred(button.dataset.sacred)));
$$('[data-tenet]').forEach(button=>button.addEventListener('click',()=>selectSacred(button.dataset.tenet)));
if ($('#sacred-title')) selectSacred('planting');
const oakOrb=$('.orb-oak'); if(oakOrb) for(let i=0;i<4;i+=1) oakOrb.append(document.createElement('i'));

const lessons={symposium:['SYMPOSIUM / 01','A thesis served at table','Instead of sitting a silent written examination, students attend a formal academic banquet, defend a thesis, debate professors, and demonstrate calm intellectual poise. Wine is ceremonial at adult gatherings; younger students participate fully with nonalcoholic vineyard beverages.'],cellar:['ARCHIVES / 02','History stored beside its vintage','Historical and scientific records rest in underground, climate-controlled Cellar Archives beside rare vintages. Scholars study an era through its documents and artifacts, then examine the bottles produced under the same weather, laws, and anxieties.'],alchemy:['ALCHEMY / 03','Fermentation as future technology','Alchemical Fermentation combines chemistry, biology, preservation, and sustainable technology. Students use native plants and fermentation-related processes to develop useful materials, energy sources, and medicinal compounds.'],field:['PRACTICUM / 04','Knowledge returned to the land','Students join an estate, archive, or Dry-Lander settlement and solve a real cultivation or preservation problem. Tradition earns respect, but evidence decides whether an idea survives.']};
$$('.academy-step').forEach((button,index)=>button.addEventListener('click',()=>{$$('.academy-step').forEach(el=>{const active=el===button;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});const line=$('.track-line span');if(line)line.style.width=`${10+index*30}%`;const data=lessons[button.dataset.lesson];['#lesson-mark','#lesson-title','#lesson-copy'].forEach((s,i)=>{$(s).textContent=data[i];});}));
const responses={tradition:'Your strongest point is that generations of land stewardship create rare practical knowledge. Your weakness is assuming expertise automatically creates a right to rule; address citizens whose work sustains the planet without owning vines.',reform:'Your moral principle is clear: citizenship should not depend on property. Strengthen the case by explaining how a representative government would still make fast, technically informed decisions during storms, blight, and The Crush.',balance:'You recognize that expertise and equal voice solve different problems. The risk is complexity: explain who settles disputes between an agricultural council and an elected assembly when their decisions conflict.'};
$$('[data-argument]').forEach(button=>button.addEventListener('click',()=>{$$('[data-argument]').forEach(el=>{const active=el===button;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});const output=$('#professor-response p');if(output)output.textContent=responses[button.dataset.argument];}));

const accord={vintage:['The Vintage Calendar','Agriculture sets the rhythm of public power.'],dry:['The Dry-Landers','Rocky exile exposes the Ascendancy’s inequality.'],coin:['Bronze Seed Coins','Heavy currency carries a petrified grape seed.']};
$$('.accord-ring').forEach(button=>button.addEventListener('click',()=>{$$('.accord-ring').forEach(el=>{const active=el===button;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});const data=accord[button.dataset.body];$('#accord-title').textContent=data[0];$('#accord-copy').textContent=data[1];}));

const creatureProfiles={wyrm:['ϟ','CELLAR GUARDIAN','Cellar Wyrm','A ferret-sized dragon with copper scales, velvet ears, and an ember-warm tail.','Underground aging caves and the warm hoops of old barrels.','Curious, territorial around chosen barrels, and fond of toasted walnuts.','Protects vintages by eating wood-boring pests.','A sleeping wyrm changes its scale color to match the barrel it guards.'],nectar:['✣','NOCTURNAL POLLINATOR','Nectar Moth','A broad-winged moth with velvet plum wings and silver-gold pollen along its antennae.','Night-blooming vineyards, especially sheltered mountain valleys.','Migrates between flowering rows and releases luminous dust with every wingbeat.','Pollinates rare nocturnal vines and helps growers predict flowering cycles.','A coordinated flock can trace the shape of a constellation above a healthy estate.'],dusk:['✦','DOMESTIC COMPANION','Dusk Moth','A palm-sized moth whose translucent wings glow amber, violet, or soft cream.','Estate homes, courtyard gardens, and lantern alcoves.','Follows familiar voices, sleeps in groups, and brightens when excited.','Serves as a living household lantern and beloved family companion.','Dusk Moths recognize songs more reliably than names.'],hound:['●','VINEYARD WORKER','Truffle Hound','A low, sturdy canine with wide paws, a velvet nose, and weatherproof burgundy fur.','Terraced vineyards, estate kennels, and forest-edge truffle grounds.','Methodically inspects soil and leaves, then celebrates discoveries with spectacular snores.','Detects rot, fungal disease, spoiled fruit, and hidden truffles before people can.','Veteran hounds can identify which row is unhealthy while riding past in a Barrel Rover.']};
function showCreature(id,scroll=false){const data=creatureProfiles[id];if(!data)return;['#creature-mark','#creature-class','#creature-name','#creature-appearance','#creature-habitat','#creature-behavior','#creature-role','#creature-fact'].forEach((s,i)=>{$(s).textContent=data[i];});$$('[data-creature]').forEach(card=>{const active=card.dataset.creature===id;card.classList.toggle('active',active);card.setAttribute('aria-pressed',String(active));});if(scroll)$('#bestiary-profile').scrollIntoView({behavior:reducedMotion?'auto':'smooth',block:'nearest'});}
$$('[data-creature]').forEach(card=>{card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-controls','bestiary-profile');const select=()=>showCreature(card.dataset.creature,true);card.addEventListener('click',select);card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}});});
if ($('#bestiary-profile')) showCreature('wyrm');

const figureProfiles={merlot:{era:'THE RESONANT ERA · 4760–PRESENT',name:'Maestro Merlot',description:'Composer, acoustic researcher, and creator of the forty-nine-glass vintage harmonica.',achievements:['Founded the Conservatory of Resonant Cellars.','Composed the ceremonial Uncorking Suite.','Mapped the natural chords of Whispering Oak.'],quote:'“A vintage remembers the room in which it learned to sing.”'},swift:{era:'THE CLEAR-CUP ERA · 4774–PRESENT',name:'Sommela Swift',description:'Cellar archivist turned independent critic, famous for blind tastings and uncompromising public reviews.',achievements:['Exposed the counterfeit Ember Vintage scandal.','Created the public Clear-Cup tasting standard.','Opened review archives to Dry-Lander cooperatives.'],quote:'“Prestige is the label. Memory is the proof.”'}};
$$('[data-figure]').forEach(button=>button.addEventListener('click',()=>{const profile=figureProfiles[button.dataset.figure];$('#figure-era').textContent=profile.era;$('#figure-name').textContent=profile.name;$('#figure-description').textContent=profile.description;$('#figure-achievements').replaceChildren(...profile.achievements.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));$('#figure-quote').textContent=profile.quote;$$('[data-figure]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));$('#figure-profile').scrollIntoView({behavior:reducedMotion?'auto':'smooth',block:'nearest'});}));

const destinations={estates:['Vineyard estates','Walk the Vitis Crown terraces, meet a multigenerational estate family, and finish in a lamp-lit tasting courtyard.'],mountains:['Grape mountains','Cross a Thyrsus Range pass among rounded grape peaks and descend by Barrel Rover through sheltered valleys.'],archives:['Cellar Archives','Study climate-kept records beneath the city, then attend an evening Symposium demonstration.'],stomp:['Great Stomp','Join a neighborhood rhythm team at Revel Square and follow the closing harvest procession.'],cloud:['Cloud-Tasting','Rise at golden hour for fig, spice, and wildflower vapors above the wine-dark sea.'],forest:['Northern forests','Follow a chartered trail through Whispering Oak groves and listen for mature trees beginning to hum.']};
$('#generate-itinerary')?.addEventListener('click',()=>{const selected=$$('.destination-grid input:checked').map(input=>input.value),output=$('#itinerary-output');if(!selected.length){output.innerHTML='<span>Choose your first destination</span><p>Select at least one place so the archive can build a route.</p>';return;}const days=selected.map((id,index)=>`<div><strong>DAY ${String(index+1).padStart(2,'0')}</strong><span><b>${destinations[id][0]}.</b> ${destinations[id][1]}</span></div>`).join('');output.innerHTML=`<span>${selected.length}-day Dionysian field itinerary</span><p>Routes begin after the morning weather bells and adapt automatically during atmospheric events.</p><div class="itinerary-days">${days}</div>`;});
const toast=$('.toast');let toastTimer;$$('[data-toast]').forEach(button=>button.addEventListener('click',()=>{clearTimeout(toastTimer);toast.textContent=button.dataset.toast;toast.classList.add('show');button.textContent='Added to field log';toastTimer=setTimeout(()=>toast.classList.remove('show'),3200);}));

// The tour crosses page boundaries. Text always works; speech begins only after Play.
const tourSteps=[
  ['home','Introduction','Welcome to Dionysus, a planet unlike any other in the galaxy. Ruby-colored oceans stretch beneath mountains shaped like enormous grapes, while golden cloud belts drift around a world cultivated for thousands of years. Here, the vineyard is more than agriculture. It is a compass, a calendar, and the rhythm by which an entire civilization understands its place in the universe.'],
  ['geography','Geography','From orbit, Dionysus appears painted in wine and violet stone. The Amaranth Sea stains its coasts ruby red, while the rounded peaks of the Thyrsus Range shelter fertile valleys. To the north, Whispering Oak forests hum beneath permanent twilight. Beyond the estates lie Dry-Lander settlements, golden quartz seams, and Revel Square, the festival capital of the Vitis Crown.'],
  ['weather','Weather','The atmosphere of Dionysus behaves almost like a living organism. Yeast Storms turn daylight amber and force growers to seal their vines. Fermentation Fog fills valleys with sweet purple mist, leaving bells to guide travelers home. Then comes Spore Snow, a beautiful lavender fall that must be cleared before it awakens unwanted cultures. Every forecast can reshape a harvest.'],
  ['society','Society and Pets','Dionysian society grows around the multigenerational estate. Grandparents preserve old methods, adults direct cultivation, and children learn each terrace by working beside them. Families share their homes with luminous Dusk Moths, gentle companions that serve as living lanterns, and Truffle Hounds, whose extraordinary noses detect disease beneath soil and leaves long before human senses can.'],
  ['education','Education','Knowledge on Dionysus must survive public challenge. Students study history in underground Cellar Archives, experiment with living chemistry, and complete field practicums among working communities. Their defining trial is the Symposium Exam: a formal banquet where each scholar defends a thesis before professors and peers. The finest answer is not simply persuasive; it must recognize the cost of its own argument.'],
  ['government','Government and Economy','Power belongs to the Purple Ascendancy, an aristocracy built upon vineyard ownership and inherited prestige. Its great estates control trade, law, and the agricultural calendar. Commerce moves through heavy bronze coins cast around petrified grape seeds. Yet beyond the prosperous valleys, Dry-Lander communities reveal the system’s inequality, asking whether cultivation should grant one citizen greater authority than another.'],
  ['cuisine','Cuisine','At a Dionysian table, food is served for conversation rather than ceremony alone. Aged cheeses, crusty breads, olives, pistachios, walnuts, and honey surround slow-braised festival dishes fragrant with winter herbs. Meals are shared family-style, often stretching late into the evening beneath glowing moth light. Here, settling a disagreement usually begins by making room for one more plate.'],
  ['transportation','Transportation','Steep terraces demand an unusual machine: the Barrel Rover. Built like an enormous oak cask, its ribbed wheels grip narrow paths while a suspended cabin remains level inside. During harvest, decorated rovers travel in convoys carrying workers, tools, and precious fruit. Their bells echo from slope to slope, announcing that the annual Crush has begun.'],
  ['beliefs','Belief System','Spiritual life follows five Sacred Seasons. Planting represents renewal; Pruning teaches disciplined sacrifice; Crushing celebrates cooperation; Fermentation invites silence and reflection; and Uncorking returns the world to music. These are not distant religious ideas. They guide household customs, public festivals, architecture, and the belief that patience can transform both a vintage and a person.'],
  ['resources','Natural Resources','Two materials sustain Dionysian technology. Whispering Oak becomes barrels, bridges, and rover shells, producing a low chord when a vintage reaches maturity. Sun-Crushed Quartz absorbs daylight and releases warmth after dusk. Buried beneath terraces and roads, it protects vines from frost and heats winter homes, turning captured sunlight into both infrastructure and political wealth.'],
  ['activities','Activities','Visitors discover Dionysus through movement. At the Great Stomp, thousands crush grapes in stadium-sized vats while neighborhood teams follow accelerating rhythms. Above the vineyards, Cloud-Tasting balloons drift through layers of fragrant atmosphere: fig in the valleys, toasted spice over the terraces, and wildflower near the northern forest. One experience shakes the ground; the other barely disturbs the sky.'],
  ['legends','Creatures and Famous Figures','Our final stop belongs to the lives that became legend. Cellar Wyrms guard barrels, Nectar Moths pollinate moonlit vines, and working hounds protect the harvest. Maestro Merlot turns resonant glass into music said to change a vintage, while critic Sommela Swift can transform an estate’s future with a single review. On Dionysus, nature, art, and reputation are never far apart.']
];
const tourPanel=$('#guided-tour'),speechAvailable='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window,synth=speechAvailable?window.speechSynthesis:null;
let tourIndex=Math.max(0,tourSteps.findIndex(step=>step[0]===page)),tourVoice=null,tourUtterance=null,tourMuted=false;
function chooseVoice(){if(!speechAvailable)return;const voices=synth.getVoices(),english=voices.filter(v=>v.lang.toLowerCase().startsWith('en'));tourVoice=english.find(v=>v.localService)||english[0]||voices[0]||null;}chooseVoice();if(speechAvailable)synth.addEventListener?.('voiceschanged',chooseVoice);
function routeFor(slug,index){const base=page==='home'?'':'../';return slug==='home'?`${base || './'}?tour=${index}`:`${base}${slug}/?tour=${index}`;}
function status(text,speaking=false){$('#tour-audio-status').textContent=text;tourPanel.classList.toggle('tour-speaking',speaking);}
function stopSpeech(text='Narration stopped'){synth?.cancel();tourUtterance=null;status(text);}
function renderTour(){const step=tourSteps[tourIndex];$('#tour-title').textContent=step[1];$('#tour-script').textContent=step[2];$('#tour-counter').textContent=`${tourIndex+1} / ${tourSteps.length}`;$('#tour-progress-bar').style.width=`${(tourIndex+1)/tourSteps.length*100}%`;$('#tour-previous').disabled=tourIndex===0;$('#tour-next').textContent=tourIndex===tourSteps.length-1?'Finish Tour':'Next Section';}
function openTour(){tourPanel.hidden=false;$$('[data-start-tour]').forEach(button=>button.hidden=true);renderTour();status(speechAvailable?'Press Play for narration':'Speech unavailable · text guide active');$('#tour-close').focus({preventScroll:true});}
function closeTour(){stopSpeech('Tour closed');tourPanel.hidden=true;$$('[data-start-tour]').forEach(button=>button.hidden=false);$('#tour-launch')?.focus({preventScroll:true});}
function moveTour(direction){if(direction>0&&tourIndex===tourSteps.length-1){closeTour();return;}stopSpeech('Text guide ready');const next=Math.max(0,Math.min(tourSteps.length-1,tourIndex+direction));if(tourSteps[next][0]!==page){location.href=routeFor(tourSteps[next][0],next);return;}tourIndex=next;renderTour();}
function speak(){if(!speechAvailable){status('Speech unavailable · text guide active');return;}if(tourMuted){status('Narration muted');return;}stopSpeech('Preparing narration');tourUtterance=new SpeechSynthesisUtterance(tourSteps[tourIndex][2]);if(tourVoice)tourUtterance.voice=tourVoice;tourUtterance.rate=.94;tourUtterance.pitch=.96;tourUtterance.onstart=()=>status(`Playing · ${tourVoice?.name||'device voice'}`,true);tourUtterance.onend=()=>status('Narration complete');tourUtterance.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))status('Audio unavailable · text guide active');};synth.speak(tourUtterance);}
$$('[data-start-tour]').forEach(button=>button.addEventListener('click',openTour));
$('#tour-close')?.addEventListener('click',closeTour);$('#tour-next')?.addEventListener('click',()=>moveTour(1));$('#tour-previous')?.addEventListener('click',()=>moveTour(-1));$('#tour-play')?.addEventListener('click',speak);$('#tour-pause')?.addEventListener('click',()=>{if(synth?.speaking&&!synth.paused){synth.pause();status('Narration paused');}});$('#tour-resume')?.addEventListener('click',()=>{if(synth?.paused){synth.resume();status(`Playing · ${tourVoice?.name||'device voice'}`,true);}else speak();});$('#tour-stop')?.addEventListener('click',()=>stopSpeech());
$('#tour-mute')?.addEventListener('click',event=>{tourMuted=!tourMuted;event.currentTarget.setAttribute('aria-pressed',String(tourMuted));event.currentTarget.textContent=tourMuted?'Unmute':'Mute';if(tourMuted)stopSpeech('Narration muted');else status('Narration ready');});
if(!speechAvailable)$$('#tour-play,#tour-pause,#tour-resume,#tour-stop,#tour-mute').forEach(button=>{button.disabled=true;button.title='Speech synthesis is not available on this device';});
const requestedTour=Number(new URLSearchParams(location.search).get('tour'));if(Number.isInteger(requestedTour)&&requestedTour>=0&&requestedTour<tourSteps.length){tourIndex=requestedTour;openTour();}

let audioContext,pulseTimer;const storyButton=$('#story-button'),AudioEngine=window.AudioContext||window.webkitAudioContext;
function stopArchivePulse(){clearInterval(pulseTimer);if(!storyButton)return;storyButton.classList.remove('playing');storyButton.setAttribute('aria-pressed','false');const label=$('span',storyButton);if(label)label.textContent='Hear a cellar tone';}
if(storyButton){storyButton.setAttribute('aria-pressed','false');if(!AudioEngine){storyButton.disabled=true;storyButton.title='Web Audio is not available on this device';}storyButton.addEventListener('click',()=>{if(!AudioEngine)return;if(storyButton.classList.contains('playing')){stopArchivePulse();return;}stopSpeech('Narration stopped for cellar tone');storyButton.classList.add('playing');storyButton.setAttribute('aria-pressed','true');$('span',storyButton).textContent='Archive pulse playing';audioContext||=new AudioEngine();const chime=()=>{const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();oscillator.type='sine';oscillator.frequency.setValueAtTime(174,audioContext.currentTime);oscillator.frequency.exponentialRampToValueAtTime(261.6,audioContext.currentTime+1.4);gain.gain.setValueAtTime(.0001,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.06,audioContext.currentTime+.12);gain.gain.exponentialRampToValueAtTime(.0001,audioContext.currentTime+1.8);oscillator.connect(gain).connect(audioContext.destination);oscillator.start();oscillator.stop(audioContext.currentTime+1.85);};chime();pulseTimer=setInterval(chime,2400);});}
addEventListener('keydown',event=>{if(event.key!=='Escape')return;if(tourPanel&&!tourPanel.hidden)closeTour();else if(exploreMenu?.classList.contains('open'))setExplore(false);else if(menuButton?.getAttribute('aria-expanded')==='true')setMenu(false);});
addEventListener('pagehide',()=>{synth?.cancel();stopArchivePulse();});
