# Dionysus — The Living Vintage

An immersive, responsive planetary encyclopedia and travel experience for the fictional world of Dionysus.

**Live site:** https://adriatic0101.github.io/dionysusatelier/

## Features

- Twelve complete worldbuilding chapters, from geography through historical figures
- Animated planet, starfield, panoramic map, weather simulator, and Sacred Seasons calendar
- Interactive bestiary, biographies, Symposium Exam, and custom travel itineraries
- Optional 12-stop narrated tour using the browser Web Speech API
- Keyboard navigation, visible focus states, reduced-motion support, and text fallbacks
- Procedural CSS/SVG-style illustrations with no downloaded image assets
- Fully static HTML, CSS, and JavaScript with no backend or build step

## Project structure

```text
dist/
  index.html          Website entry point
  styles.css          Core layout and visual system
  immersive.css       Illustrated scenes and atmospheric animation
  interactions.css    Interactive tools, responsive polish, and tour UI
  script.js           All browser-local interactions
.github/workflows/
  deploy.yml          GitHub Pages deployment workflow
```

All website assets use relative paths, so `dist/` can be published as the site root under `/dionysusatelier/`.

## Run locally

From the repository root:

```sh
python3 -m http.server 8080 --directory dist
```

Open http://localhost:8080/ in a browser. No package installation is required. Opening `dist/index.html` directly also works, although a local server more closely matches GitHub Pages.

## Publish with GitHub Pages

The included workflow automatically deploys `dist/` whenever a commit is pushed to `main`.

1. Push the repository to GitHub.
2. Open **Settings → Pages** in the repository.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push to `main`, or open **Actions → Deploy Dionysus to GitHub Pages → Run workflow**.
5. Wait for the workflow’s `Publish dist directory` job to complete.

The published URL is:

```text
https://adriatic0101.github.io/dionysusatelier/
```

If a deployment fails, check the workflow log first. It verifies the static entry point, all required stylesheets, and JavaScript syntax before uploading the Pages artifact.
