# Outlandish

A daily set of five. Each round is a true story with a word missing. That word, and the country it happened in, are spelled from one set of letters, each used once. The map starts as a strip of coast and pulls back as you solve.

- `page.html`: markup and styles
- `app.js`: the game, the map and the letters
- `stories.js`: the five rounds, each with its source
- `data.json`: coastlines, borders, rivers, lakes and ice from Natural Earth, made by `tools/make-data.mjs`
- `build.mjs`: builds `public/index.html` from the files above and the Urbanist font

Run `npm install`, then `npm run build`, and open `public/index.html`.
