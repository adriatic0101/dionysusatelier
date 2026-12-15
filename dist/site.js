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
  vitis:['La Couronne de Vitis','Les vignobles en terrasses montent sur les collines du nord. Les villages restent au-dessus des cultures, et de petits escaliers relient les pressoirs, les maisons et les marchés.','4 280 m','Vallées des domaines'],
  amaranth:['La Mer d’Amarante','Cet immense océan passe du rouge rubis près des côtes au violet profond au large. Les ports se trouvent sur de hauts quais, où les marées influencent la cuisine et le commerce.','−9,100 m','Côte rubis'],
  thyrsus:['La Chaîne de Thyrsus','Les montagnes ressemblent à une grappe de raisins géante. Des vallées fertiles séparent leurs sommets ronds, et les domaines célèbres profitent de la chaleur qui produit d’excellentes récoltes.','6,730 m','Sommets en raisins'],
  oak:['Le Nord murmurant','Les forêts de Chêne murmurant restent sous une lumière violette. Les forestiers utilisent des ponts qui résonnent et plantent trois jeunes arbres pour chaque arbre coupé.','61° nord','Bois musical'],
  drylands:['La Frontière des terres sèches','Des villages sculptés par le vent s’accrochent aux collines rocheuses. Leurs habitants extraient la pierre, construisent des systèmes d’eau et gardent une culture indépendante.','310 mm de pluie','Villages rocheux'],
  quartz:['Le Gisement de quartz Hélien','Le Quartz solaire sort du sol comme un récif doré. Les sites protégés conservent la lumière pour chauffer les terrasses, les routes et les maisons en hiver.','43 °C stockés','Cristal solaire'],
  revel:['Place des Fêtes','La plus grande ville de la Couronne de Vitis entoure une cuve immense. Pendant la Grande Fête du Raisin, ses avenues deviennent musicales. Les autres jours, les marchés vendent des produits et des pièces à graines.','840 000','Capitale des fêtes']
};
$$('[data-region]').forEach(control => control.addEventListener('click', () => {
  const data = regionData[control.dataset.region]; if (!data) return;
  ['#region-title','#region-copy','#region-alt','#region-feature'].forEach((selector, index) => { const el = $(selector); if (el) el.textContent = data[index]; });
  $$('[data-region]').forEach(el => { const active = el.dataset.region === control.dataset.region; el.classList.toggle('active', active); el.setAttribute('aria-pressed', String(active)); });
}));
$$('[data-region]').forEach(el => el.setAttribute('aria-pressed', String(el.classList.contains('active'))));

const weatherStates = {
  clear:['ATMOSPHÈRE · CALME','Ciel dégagé','Un ciel violet et calme montre les nuages dorés au-dessus des terrasses. Les voyages et les récoltes continuent normalement.'],
  yeast:['ALERTE · TURBULENCE DORÉE','Tempête de levure','La levure traverse les vignobles. Les équipes ferment les treilles et les aérations, et les voyages s’arrêtent hors des routes protégées.'],
  fog:['AVIS · VISIBILITÉ FAIBLE','Brouillard de fermentation','Une brume violette remplit les vallées. Les cloches de bronze et les portes lumineuses indiquent le chemin du retour.'],
  spore:['SURVEILLANCE · CHUTE DE SPORES','Neige de spores','Des spores blanches et violettes couvrent les rangées endormies. Elles sont belles, mais il faut les enlever avant le dégel.']
};
const particleField = $('.weather-particles');
if (particleField) for (let i=0;i<24;i+=1) { const p=document.createElement('i'); p.style.left=`${i*37%96}%`; p.style.top=`${i*53%88}%`; p.style.animationDelay=`${-(i%9)*.55}s`; particleField.append(p); }
function setClimat(id) {
  const data=weatherStates[id], viewport=$('#weather-viewport'); if (!data || !viewport) return;
  viewport.className=`weather-viewport ${id}`;
  ['#weather-code','#weather-title','#weather-description'].forEach((selector,index)=>{$(selector).textContent=data[index];});
  $$('[data-weather]').forEach(el=>{const active=el.dataset.weather===id;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});
  $$('.weather-card').forEach(el=>{const active=el.dataset.season===id;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});
}
$$('[data-weather]').forEach(button=>button.addEventListener('click',()=>setClimat(button.dataset.weather)));
$$('.weather-card').forEach(button=>button.addEventListener('click',()=>setClimat(button.dataset.season)));
if ($('#weather-viewport')) setClimat('clear');

const sacredSeasons={
  planting:['❧','Plantation','Renouveau et espoir','Les familles plantent les premières graines ensemble et décorent leurs portes avec de jeunes pousses.','La Fête des lanternes remplit les terrasses de lumières dorées et de chansons pleines d’espoir.'],
  pruning:['✂','Taille','Sacrifice et discipline','Les citoyens choisissent une mauvaise habitude à abandonner, puis coupent un ruban sur la vigne commune.','La procession des ciseaux silencieux honore les bons choix avec une seule sonnerie de cloche.'],
  crushing:['●','Pressage','Coopération et abondance','Les voisins travaillent dans les cuves en suivant le même rythme et partagent les premiers fruits pressés.','La Grande Fête du Raisin réunit tous les quartiers dans une compétition musicale et amicale.'],
  fermentation:['◐','Fermentation','Silence, patience et réflexion','Les maisons baissent leurs lumières, les habitants écrivent à leur futur moi et les caves restent calmes.','La Veillée d’hiver réunit les familles près des tonneaux qui murmurent doucement.'],
  uncorking:['✦','Ouverture des bouteilles','Fête, musique et renouveau','Les lettres sont ouvertes et les familles partagent le premier millésime du printemps.','La Fête des portes ouvertes remplit les rues de musique, de fleurs et de grandes tables.']
};
function selectSacred(id){const data=sacredSeasons[id];if(!data)return;['#sacred-symbol','#sacred-title','#sacred-meaning','#sacred-tradition','#sacred-celebration'].forEach((s,i)=>{$(s).textContent=data[i];});$$('.sacred-stage').forEach(el=>{const active=el.dataset.sacred===id;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});$$('[data-tenet]').forEach(el=>{const active=el.dataset.tenet===id;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});}
$$('.sacred-stage').forEach(button=>button.addEventListener('click',()=>selectSacred(button.dataset.sacred)));
$$('[data-tenet]').forEach(button=>button.addEventListener('click',()=>selectSacred(button.dataset.tenet)));
if ($('#sacred-title')) selectSacred('planting');
const oakOrb=$('.orb-oak'); if(oakOrb) for(let i=0;i<4;i+=1) oakOrb.append(document.createElement('i'));

const lessons={symposium:['SYMPOSIUM / 01','Une thèse présentée à table','Au lieu de passer un examen écrit, les élèves participent à un banquet scolaire. Ils défendent une idée et discutent avec leurs professeurs. Le vin est réservé aux adultes, tandis que les jeunes boivent des boissons de raisin sans alcool.'],cellar:['ARCHIVES / 02','L’histoire conservée près de son millésime','Les Archives des caves protègent des documents historiques et scientifiques près de millésimes rares. Les élèves étudient une époque, puis observent les bouteilles produites sous le même climat et les mêmes lois.'],alchemy:['ALCHIMIE / 03','La fermentation comme technologie du futur','La Fermentation alchimique mélange la chimie, la biologie et les technologies durables. Les élèves utilisent des plantes locales pour créer des matériaux, de l’énergie et des produits médicaux.'],field:['STAGE / 04','Le savoir rendu à la terre','Les élèves travaillent dans un domaine, des archives ou un village des terres sèches. Ils résolvent un vrai problème, car les preuves décident si une idée peut continuer.']};
$$('.academy-step').forEach((button,index)=>button.addEventListener('click',()=>{$$('.academy-step').forEach(el=>{const active=el===button;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});const line=$('.track-line span');if(line)line.style.width=`${10+index*30}%`;const data=lessons[button.dataset.lesson];['#lesson-mark','#lesson-title','#lesson-copy'].forEach((s,i)=>{$(s).textContent=data[i];});}));
const responses={tradition:'Votre meilleure idée est que plusieurs générations créent des connaissances utiles. Cependant, l’expérience ne donne pas automatiquement le droit de gouverner. Pensez aussi aux citoyens qui travaillent sans posséder de vignes.',reform:'Votre principe est clair : la citoyenneté ne dépend pas de la propriété. Expliquez maintenant comment un gouvernement élu prendrait rapidement de bonnes décisions pendant les tempêtes et Les Vendanges.',balance:'Vous comprenez que l’expérience et l’égalité répondent à des problèmes différents. Cependant, ce système est complexe. Qui décidera quand le conseil agricole et l’assemblée ne seront pas d’accord ?'};
$$('[data-argument]').forEach(button=>button.addEventListener('click',()=>{$$('[data-argument]').forEach(el=>{const active=el===button;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});const output=$('#professor-response p');if(output)output.textContent=responses[button.dataset.argument];}));

const accord={vintage:['Le Calendrier des vendanges','L’agriculture donne le rythme au pouvoir public.'],dry:['Les Habitants des terres sèches','L’exil rocheux montre l’inégalité de la Suprématie.'],coin:['Pièces à graines en bronze','Cette monnaie lourde contient une graine de raisin pétrifiée.']};
$$('.accord-ring').forEach(button=>button.addEventListener('click',()=>{$$('.accord-ring').forEach(el=>{const active=el===button;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});const data=accord[button.dataset.body];$('#accord-title').textContent=data[0];$('#accord-copy').textContent=data[1];}));

const creatureProfiles={wyrm:['ϟ','GARDIEN DES CAVES','Petit dragon des caves','Un dragon de la taille d’un furet, avec des écailles cuivrées et une queue chaude.','Les caves souterraines et les cercles chauds des vieux tonneaux.','Il est curieux, protège son tonneau et adore les noix grillées.','Il protège les millésimes en mangeant les insectes du bois.','Quand il dort, ses écailles prennent la couleur du tonneau qu’il protège.'],nectar:['✣','POLLINISATEUR NOCTURNE','Papillon de nectar','Un grand papillon aux ailes violettes, avec du pollen argenté sur ses antennes.','Les vignobles qui fleurissent la nuit, surtout dans les vallées protégées.','Il voyage entre les vignes en fleurs et libère une poussière lumineuse.','Il pollinise les vignes nocturnes et aide à prévoir les périodes de floraison.','Un groupe peut dessiner une constellation au-dessus d’un domaine en bonne santé.'],dusk:['✦','ANIMAL DOMESTIQUE','Papillon du crépuscule','Un petit papillon dont les ailes brillent en orange, violet ou crème.','Les maisons des domaines, les jardins et les coins réservés aux lanternes.','Il suit les voix familières, dort en groupe et brille davantage quand il est content.','Il sert de lanterne vivante et de compagnon aimé par la famille.','Les Papillons du crépuscule reconnaissent mieux les chansons que les noms.'],hound:['●','TRAVAILLEUR DU VIGNOBLE','Chien truffier','Un chien solide avec de grandes pattes, un nez doux et un pelage bordeaux.','Les vignobles en terrasses, les chenils et les zones de truffes près des forêts.','Il inspecte la terre et les feuilles, puis célèbre ses découvertes avec de grands ronflements.','Il détecte la pourriture, les champignons, les fruits abîmés et les truffes cachées.','Les chiens expérimentés peuvent trouver une rangée malade depuis un véhicule-tonneau.']};
function showCreature(id,scroll=false){const data=creatureProfiles[id];if(!data)return;['#creature-mark','#creature-class','#creature-name','#creature-appearance','#creature-habitat','#creature-behavior','#creature-role','#creature-fact'].forEach((s,i)=>{$(s).textContent=data[i];});$$('[data-creature]').forEach(card=>{const active=card.dataset.creature===id;card.classList.toggle('active',active);card.setAttribute('aria-pressed',String(active));});if(scroll)$('#bestiary-profile').scrollIntoView({behavior:reducedMotion?'auto':'smooth',block:'nearest'});}
$$('[data-creature]').forEach(card=>{card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-controls','bestiary-profile');const select=()=>showCreature(card.dataset.creature,true);card.addEventListener('click',select);card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}});});
if ($('#bestiary-profile')) showCreature('wyrm');

const figureProfiles={merlot:{era:'L’ÈRE MUSICALE · 4760–AUJOURD’HUI',name:'Maestro Merlot',description:'Compositeur, chercheur en acoustique et créateur de l’harmonica à quarante-neuf verres.',achievements:['Il a fondé le Conservatoire des caves musicales.','Il a composé la Suite de l’ouverture des bouteilles.','Il a étudié les accords naturels du Chêne murmurant.'],quote:'« Un millésime se souvient de la salle où il a appris à chanter. »'},swift:{era:'L’ÈRE DE LA COUPE CLAIRE · 4774–AUJOURD’HUI',name:'Sommela Swift',description:'Ancienne archiviste devenue critique indépendante, célèbre pour ses dégustations à l’aveugle.',achievements:['Elle a révélé le scandale du faux Millésime de braise.','Elle a créé la règle publique de la Coupe claire.','Elle a ouvert les archives des critiques aux coopératives des terres sèches.'],quote:'« Le prestige est l’étiquette. La mémoire est la preuve. »'}};
$$('[data-figure]').forEach(button=>button.addEventListener('click',()=>{const profile=figureProfiles[button.dataset.figure];$('#figure-era').textContent=profile.era;$('#figure-name').textContent=profile.name;$('#figure-description').textContent=profile.description;$('#figure-achievements').replaceChildren(...profile.achievements.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));$('#figure-quote').textContent=profile.quote;$$('[data-figure]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));$('#figure-profile').scrollIntoView({behavior:reducedMotion?'auto':'smooth',block:'nearest'});}));

const destinations={estates:['Domaines viticoles familiaux','Promenez-vous sur les terrasses de Vitis, rencontrez une famille et terminez dans une cour éclairée.'],mountains:['Montagnes en forme de raisins','Traversez la Chaîne de Thyrsus, puis descendez les vallées en véhicule-tonneau.'],archives:['Archives des caves','Étudiez les archives sous la ville, puis assistez à un symposium le soir.'],stomp:['Grande Fête du Raisin','Rejoignez une équipe sur la Place des Fêtes et suivez la procession finale.'],cloud:['Dégustation des nuages','Montez à l’heure dorée pour goûter les parfums de figue, d’épices et de fleurs.'],forest:['Forêts du nord','Suivez un sentier dans les Chênes murmurants et écoutez les arbres adultes.']};
$('#generate-itinerary')?.addEventListener('click',()=>{const selected=$$('.destination-grid input:checked').map(input=>input.value),output=$('#itinerary-output');if(!selected.length){output.innerHTML='<span>Choisissez votre première destination</span><p>Choisissez au moins un lieu pour que les archives créent un itinéraire.</p>';return;}const days=selected.map((id,index)=>`<div><strong>JOUR ${String(index+1).padStart(2,'0')}</strong><span><b>${destinations[id][0]}.</b> ${destinations[id][1]}</span></div>`).join('');output.innerHTML=`<span>${selected.length}-jours sur Dionysus</span><p>Les itinéraires commencent après les cloches du matin et changent selon le climat.</p><div class="itinerary-days">${days}</div>`;});
const toast=$('.toast');let toastTimer;$$('[data-toast]').forEach(button=>button.addEventListener('click',()=>{clearTimeout(toastTimer);toast.textContent=button.dataset.toast;toast.classList.add('show');button.textContent='Ajouté au carnet de voyage';toastTimer=setTimeout(()=>toast.classList.remove('show'),3200);}));

// The tour crosses page boundaries. Text always works; speech begins only after Play.
const tourSteps=[
  ['home','Introduction','Bienvenue sur Dionysus, une planète extraordinaire. Des océans rouges s’étendent sous des montagnes en forme de raisins, pendant que des nuages dorés traversent le ciel. Ici, la vigne est plus qu’une plante. Elle guide le calendrier et le rythme de toute la civilisation.'],
  ['geography','Géographie','Depuis l’espace, Dionysus semble peint en rouge et en violet. La Mer d’Amarante touche les côtes rubis, tandis que les Montagnes en forme de raisins protègent des vallées fertiles. Au nord, les Chênes murmurants chantent sous une lumière violette. Plus loin se trouvent les terres sèches, le quartz doré et la Place des Fêtes.'],
  ['weather','Climat','L’atmosphère de Dionysus ressemble à un être vivant. Les Tempêtes de levure rendent le ciel doré et obligent les cultivateurs à protéger les vignes. Le Brouillard de fermentation remplit les vallées, où les cloches guident les voyageurs. Ensuite, la Neige de spores tombe et doit être enlevée avant le dégel.'],
  ['society','Société et animaux','La société de Dionysus grandit autour des domaines familiaux. Les grands-parents protègent les anciennes méthodes, les adultes dirigent les cultures et les enfants apprennent en travaillant. Les familles vivent avec des Papillons du crépuscule lumineux et des Chiens truffiers qui détectent les maladies.'],
  ['education','Éducation','Sur Dionysus, le savoir doit résister aux questions du public. Les élèves étudient dans les Archives des caves et font des expériences de chimie. Pendant l’Examen du symposium, chaque élève défend une idée devant les professeurs. Une excellente réponse reconnaît aussi ses propres faiblesses.'],
  ['government','Gouvernement et économie','Le pouvoir appartient à la Suprématie pourpre, qui dépend des vignobles et du prestige familial. Les grands domaines contrôlent le commerce, les lois et le calendrier agricole. Des pièces lourdes avec des graines pétrifiées servent de monnaie. Cependant, les terres sèches montrent que ce système reste très inégal.'],
  ['cuisine','Gastronomie','À table, les habitants mangent surtout pour parler et partager. Les fromages, le pain, les olives, les noix et le miel entourent des plats mijotés. Les repas continuent souvent sous la lumière des papillons. Pour résoudre un désaccord, on commence par ajouter une assiette.'],
  ['transportation','Transports','Les terrasses demandent une machine spéciale : le véhicule-tonneau. Ses roues saisissent les chemins étroits, tandis que la cabine reste droite. Pendant les récoltes, les véhicules transportent les travailleurs, les outils et les fruits. Leurs cloches annoncent le début des Vendanges.'],
  ['beliefs','Croyances et traditions','La vie spirituelle suit cinq Saisons sacrées. La Plantation représente le renouveau, la Taille enseigne le sacrifice et le Pressage célèbre la coopération. La Fermentation invite au silence, puis l’Ouverture des bouteilles rapporte la musique. Ces idées guident les maisons, les fêtes et la vie quotidienne.'],
  ['resources','Ressources naturelles','Deux matériaux soutiennent la technologie de Dionysus. Le Chêne murmurant devient des tonneaux, des ponts et des coques. Le Quartz solaire absorbe la lumière et libère de la chaleur la nuit. Sous les routes et les terrasses, il protège les vignes du gel.'],
  ['activities','Activités','Les visiteurs découvrent Dionysus en bougeant. Pendant la Grande Fête du Raisin, des milliers de personnes pressent les fruits en musique. Au-dessus des vignobles, les montgolfières traversent des parfums de figue, d’épices et de fleurs. Une activité fait trembler le sol, tandis que l’autre reste calme dans le ciel.'],
  ['creatures','Créatures et personnages célèbres','Notre dernière étape présente les vies devenues légendaires. Les Petits dragons des caves gardent les tonneaux et les Papillons de nectar pollinisent les vignes. Maestro Merlot crée une musique qui change le vin. Sommela Swift peut transformer l’avenir d’un domaine avec une seule critique.']
];
const tourPanel=$('#guided-tour'),speechAvailable='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window,synth=speechAvailable?window.speechSynthesis:null;
let tourIndex=page==='legends'?tourSteps.length-1:Math.max(0,tourSteps.findIndex(step=>step[0]===page)),tourVoice=null,tourUtterance=null,tourMuted=false;
function chooseVoice(){if(!speechAvailable)return;const voices=synth.getVoices(),french=voices.filter(v=>v.lang.toLowerCase().startsWith('fr'));tourVoice=french.find(v=>v.localService)||french[0]||voices[0]||null;}chooseVoice();if(speechAvailable)synth.addEventListener?.('voiceschanged',chooseVoice);
function routeFor(slug,index){const base=page==='home'?'':'../';return slug==='home'?`${base || './'}?tour=${index}`:`${base}${slug}/?tour=${index}`;}
function status(text,speaking=false){$('#tour-audio-status').textContent=text;tourPanel.classList.toggle('tour-speaking',speaking);}
function stopSpeech(text='Narration arrêtée'){synth?.cancel();tourUtterance=null;status(text);}
function renderTour(){const step=tourSteps[tourIndex];$('#tour-title').textContent=step[1];$('#tour-script').textContent=step[2];$('#tour-counter').textContent=`${tourIndex+1} / ${tourSteps.length}`;$('#tour-progress-bar').style.width=`${(tourIndex+1)/tourSteps.length*100}%`;$('#tour-previous').disabled=tourIndex===0;$('#tour-next').textContent=tourIndex===tourSteps.length-1?(page==='creatures'?'Voir les personnages célèbres':'Terminer la visite'):'Section suivante';}
function openTour(){tourPanel.hidden=false;document.body.classList.add('tour-open');$$('[data-start-tour]').forEach(button=>button.hidden=true);renderTour();status(speechAvailable?'Appuyez sur Lire pour écouter':'Voix indisponible · guide écrit actif');$('#tour-close').focus({preventScroll:true});}
function closeTour(){stopSpeech('Visite fermée');tourPanel.hidden=true;document.body.classList.remove('tour-open');$$('[data-start-tour]').forEach(button=>button.hidden=false);$('#tour-launch')?.focus({preventScroll:true});}
function moveTour(direction){if(direction>0&&tourIndex===tourSteps.length-1){if(page==='creatures'){stopSpeech('Guide écrit prêt');location.href='../legends/?tour=11';return;}closeTour();return;}stopSpeech('Guide écrit prêt');const next=Math.max(0,Math.min(tourSteps.length-1,tourIndex+direction));if(tourSteps[next][0]!==page){location.href=routeFor(tourSteps[next][0],next);return;}tourIndex=next;renderTour();}
function speak(){if(!speechAvailable){status('Voix indisponible · guide écrit actif');return;}if(tourMuted){status('Narration coupée');return;}stopSpeech('Préparation de la narration');tourUtterance=new SpeechSynthesisUtterance(tourSteps[tourIndex][2]);tourUtterance.lang='fr-FR';if(tourVoice)tourUtterance.voice=tourVoice;tourUtterance.rate=.94;tourUtterance.pitch=.96;tourUtterance.onstart=()=>status(`Lecture · ${tourVoice?.name||'voix de l’appareil'}`,true);tourUtterance.onend=()=>status('Narration terminée');tourUtterance.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))status('Audio indisponible · guide écrit actif');};synth.speak(tourUtterance);}
$$('[data-start-tour]').forEach(button=>button.addEventListener('click',openTour));
$('#tour-close')?.addEventListener('click',closeTour);$('#tour-next')?.addEventListener('click',()=>moveTour(1));$('#tour-previous')?.addEventListener('click',()=>moveTour(-1));$('#tour-play')?.addEventListener('click',speak);$('#tour-pause')?.addEventListener('click',()=>{if(synth?.speaking&&!synth.paused){synth.pause();status('Narration en pause');}});$('#tour-resume')?.addEventListener('click',()=>{if(synth?.paused){synth.resume();status(`Lecture · ${tourVoice?.name||'voix de l’appareil'}`,true);}else speak();});$('#tour-stop')?.addEventListener('click',()=>stopSpeech());
$('#tour-mute')?.addEventListener('click',event=>{tourMuted=!tourMuted;event.currentTarget.setAttribute('aria-pressed',String(tourMuted));event.currentTarget.textContent=tourMuted?'🔊 Réactiver le son':'🔇 Couper le son';if(tourMuted)stopSpeech('Narration coupée');else status('Narration prête');});
if(!speechAvailable)$$('#tour-play,#tour-pause,#tour-resume,#tour-stop,#tour-mute').forEach(button=>{button.disabled=true;button.title='La synthèse vocale n’est pas disponible sur cet appareil';});
const requestedTour=Number(new URLSearchParams(location.search).get('tour'));if(Number.isInteger(requestedTour)&&requestedTour>=0&&requestedTour<tourSteps.length){tourIndex=requestedTour;openTour();}

let audioContext,pulseTimer;const storyButton=$('#story-button'),AudioEngine=window.AudioContext||window.webkitAudioContext;
function stopArchivePulse(){clearInterval(pulseTimer);if(!storyButton)return;storyButton.classList.remove('playing');storyButton.setAttribute('aria-pressed','false');const label=$('span',storyButton);if(label)label.textContent='Écouter un son de cave';}
if(storyButton){storyButton.setAttribute('aria-pressed','false');if(!AudioEngine){storyButton.disabled=true;storyButton.title='Le son Web n’est pas disponible sur cet appareil';}storyButton.addEventListener('click',()=>{if(!AudioEngine)return;if(storyButton.classList.contains('playing')){stopArchivePulse();return;}stopSpeech('Narration arrêtée pour écouter le son de la cave');storyButton.classList.add('playing');storyButton.setAttribute('aria-pressed','true');$('span',storyButton).textContent='Son des archives en cours';audioContext||=new AudioEngine();const chime=()=>{const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();oscillator.type='sine';oscillator.frequency.setValueAtTime(174,audioContext.currentTime);oscillator.frequency.exponentialRampToValueAtTime(261.6,audioContext.currentTime+1.4);gain.gain.setValueAtTime(.0001,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.06,audioContext.currentTime+.12);gain.gain.exponentialRampToValueAtTime(.0001,audioContext.currentTime+1.8);oscillator.connect(gain).connect(audioContext.destination);oscillator.start();oscillator.stop(audioContext.currentTime+1.85);};chime();pulseTimer=setInterval(chime,2400);});}
addEventListener('keydown',event=>{if(event.key!=='Escape')return;if(tourPanel&&!tourPanel.hidden)closeTour();else if(exploreMenu?.classList.contains('open'))setExplore(false);else if(menuButton?.getAttribute('aria-expanded')==='true')setMenu(false);});
addEventListener('pagehide',()=>{synth?.cancel();stopArchivePulse();});
