# Portfolio

The personal site of Fahed Alhanawi: one page, in English and Arabic, with an interactive mind map of his work at the top.

The map is laid out like the plan of Baghdad's Round City: a centre, an inner wall that carries the four branches like gates, and an outer wall that carries the leaves. It mirrors when the language changes, works by mouse, touch and keyboard, and falls back to a plain list on small screens and without JavaScript.

## How it is built

No framework and no external requests. Everything is static HTML, CSS and JavaScript.

| File | What it holds |
|---|---|
| `assets/data/messages.js` | Every sentence on the page, in English and Arabic |
| `assets/data/projects.js` | The project list: names, one-line descriptions, links |
| `assets/data/site.js` | Contact links and the shape of the mind map |
| `assets/js/map-layout.js` | The geometry of the map (no DOM, so it can be tested) |
| `assets/js/map.js`, `page.js` | Drawing the map; the language switch and motion |
| `scripts/build.js` | Writes the English text into `index.html` for readers without JavaScript |

The language switch is [daad](https://github.com/fahedalhanawi2-wq/daad).

## Editing the content

1. Change the text in `assets/data/messages.js` (both languages), or a project in `assets/data/projects.js`. A project with `hidden: true` stays off the page and off the map.
2. Run `npm run build` to refresh `index.html`.
3. Run `npm test`. The tests check that both languages have the same keys, that every link is valid, that the map lays out without overlapping labels in both directions, and that `index.html` matches the data.

```bash
npm install
npm run serve   # preview on http://localhost:8080
npm test
```

## Publishing

The site is plain files, so any static host can serve the folder as it is. This copy is served by GitHub Pages from the `main` branch.
