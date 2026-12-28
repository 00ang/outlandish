# Outlandish

A daily crossword of five true stories. Each story has a word missing. That word, and the country it happened in, are spelled from one set of letters, each used once. Solved words fill in letters for the words they cross. The map starts as a strip of coast and pulls back as you solve.

- `page.html`: markup and styles
- `app.js`: the game, the map and the letters
- `stories.js`: each day's five stories, their sources and the grid. The newest set dated today or earlier is the one shown
- `data.json`: coastlines, borders, rivers, lakes and ice from Natural Earth, made by `tools/make-data.mjs`
- `build.mjs`: builds `public/index.html` from the files above and the Urbanist font

Run `npm install`, then `npm run build`, and open `public/index.html`.
