# Dionysus — The Living Vintage

An immersive, responsive world atlas for the fictional planet Dionysus. The site is intentionally buildless: open `dist/index.html` directly or serve `dist/` with any static server.

The production site is deployed from `dist/` by `.github/workflows/deploy.yml`, so `dist/index.html` becomes the root page at:

https://adriatic0101.github.io/dionysusatelier/

## Local preview

```sh
python3 -m http.server 8080 --directory dist
```

Then visit `http://localhost:8080`.
