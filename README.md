# Kiro Crew Design System (documentation site)

Design documentation for the [Kiro Crew](https://github.com/kirodotdev/KiroCrew) dashboard, published at
https://kirocrew.bakikaradeniz.com.

Every value on the site is read from the KiroCrew source. Nothing is drawn by hand.

## How it works

```
npm run sync     # copy design source files from a KiroCrew checkout into vendor/kirocrew/
npm run verify   # fail if a component example uses a CSS class that is not in the source
npm run build    # generate dist/ (static HTML + the app's own Tailwind stylesheet)
npm run preview  # preview at http://127.0.0.1:4173
```

`sync` takes a path or `KIROCREW_REPO` (default `~/Desktop/Dev/kirocrew/KiroCrew`) and pins the commit in
`vendor/kirocrew/SOURCE.json`. The site shows that commit in its footer and on the About page, together with an
automatic comparison of `DESIGN.md` against the code.

- `lib/extract.mjs` parses theme palettes, tokens, the Tailwind bridge, DESIGN.md, docs and component sources.
- `lib/foundations.mjs`, `lib/components.mjs`, `build.mjs` render the pages.
- `content/components/<slug>/` holds one entry per component (see `content/README.md`).

## Deploy

`Dockerfile` builds the site and serves `dist/` with nginx on port 80. Dokploy builds it from this repository.

## License

Site code: MIT. Vendored KiroCrew files in `vendor/kirocrew/` keep their Apache License 2.0 (see `vendor/kirocrew/LICENSE`).
