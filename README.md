# Dionysus — Le monde du vin

Une encyclopédie planétaire immersive et responsive consacrée au monde imaginaire de Dionysus.

**Site en ligne :** https://adriatic0101.github.io/dionysusatelier/

## Fonctionnalités

- Une page d’accueil cinématographique et douze destinations distinctes
- Une planète animée, un ciel étoilé, une carte panoramique et un simulateur de climat
- Un bestiaire, des biographies, l’Examen du symposium et des itinéraires personnalisés
- Une visite guidée de douze étapes avec narration française facultative
- Une navigation au clavier, des états de focus visibles et un mode de mouvement réduit
- Des illustrations procédurales en CSS, sans images externes
- Un site entièrement statique en HTML, CSS et JavaScript

## Structure du projet

```text
dist/
  index.html          Accueil et portail planétaire
  geography/          Géographie et carte interactive
  weather/            Simulateur de climat
  society/            Famille, domaines et animaux
  education/          Académies et Examen du symposium
  government/         Gouvernement et économie
  cuisine/            Gastronomie
  transportation/     Véhicules-tonneaux
  beliefs/            Saisons sacrées
  resources/          Ressources naturelles
  activities/         Fêtes et organisateur de voyage
  creatures/          Bestiaire interactif
  legends/            Personnages historiques
  styles.css          Mise en page et système visuel
  immersive.css       Illustrations et animations atmosphériques
  interactions.css    Outils interactifs et visite guidée
  multipage.css       Navigation et styles des pages
  site.js             Interactions partagées entre les pages
.github/workflows/
  deploy.yml          Déploiement GitHub Pages
```

Toutes les ressources utilisent des chemins relatifs. Le dossier `dist/` peut donc être publié sous `/dionysusatelier/`.

## Lancer le site localement

Depuis la racine du dépôt :

```sh
python3 -m http.server 8080 --directory dist
```

Ouvrez http://localhost:8080/ dans un navigateur. Aucune installation n’est nécessaire. Le serveur local permet aux routes comme `/geography/` de fonctionner comme sur GitHub Pages.

## Publier avec GitHub Pages

Le workflow inclus publie automatiquement `dist/` après chaque envoi sur la branche `main`.

1. Envoyez le dépôt sur GitHub.
2. Ouvrez **Settings → Pages** dans le dépôt.
3. Dans **Build and deployment**, choisissez **GitHub Actions** comme source.
4. Envoyez les changements sur `main`, ou lancez manuellement le workflow dans **Actions**.
5. Attendez la fin du travail **Publish dist directory**.

Le site sera disponible ici :

```text
https://adriatic0101.github.io/dionysusatelier/
```

Si le déploiement échoue, consultez les journaux du workflow. Il vérifie les treize pages, les liens relatifs, les feuilles de style et la syntaxe JavaScript avant la publication.
