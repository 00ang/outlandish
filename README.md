# Outlandish

A daily crossword of five true stories. Each story has a word missing. That word, and the country it happened in, are spelled from one set of letters, each used once. Solved words fill in letters for the words they cross. The map starts as a strip of coast and pulls back as you solve.

- `page.html`: markup and styles
- `app.js`: the game, the map and the letters
- `days/`: one file for each date, with its five stories, their sources and the grid. The newest one dated today or earlier is shown
- `maps/`: the coastlines, borders, rivers, lakes and ice for each day, from Natural Earth, made by `tools/make-data.mjs`
- `tools/make-grid.py`: finds a crossword for ten words
- `retired.json`: stories from the first version, already played and never to be used again
- `build.mjs`: stops if any country, answer or source appears twice, across every day and `retired.json`. Otherwise it builds `public/index.html` from the files above and the Urbanist font

Run `npm install`, then `npm run build`, and serve the `public` folder.
