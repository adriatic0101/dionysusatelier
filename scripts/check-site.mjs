import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

const routes = ['', 'geography', 'weather', 'society', 'education', 'government', 'cuisine', 'transportation', 'beliefs', 'resources', 'activities', 'creatures', 'legends'];
const files = routes.map(route => route ? `dist/${route}/index.html` : 'dist/index.html');
const errors = [];

for (const file of files) {
  if (!existsSync(file)) { errors.push(`Page manquante : ${file}`); continue; }
  const html = readFileSync(file, 'utf8');
  if (!html.includes('<html lang="fr"')) errors.push(`Langue française absente : ${file}`);
  if (/(?:href|src)="\//.test(html)) errors.push(`Chemin absolu incompatible avec GitHub Pages : ${file}`);
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = match[1];
    if (/^(?:https?:|#|mailto:|tel:)/.test(target) || target === '') continue;
    const clean = target.split(/[?#]/)[0];
    if (!clean) continue;
    let resolved = normalize(join(dirname(file), clean));
    if (clean.endsWith('/')) resolved = join(resolved, 'index.html');
    if (!existsSync(resolved)) errors.push(`Lien introuvable dans ${file} : ${target}`);
  }
}

for (const asset of ['dist/styles.css','dist/immersive.css','dist/interactions.css','dist/multipage.css','dist/site.js','dist/.nojekyll']) {
  if (!existsSync(asset)) errors.push(`Ressource manquante : ${asset}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Vérification réussie : ${files.length} pages françaises et tous leurs liens sont valides.`);
