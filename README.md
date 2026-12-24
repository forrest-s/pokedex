# Pokédex

Look up any Pokémon in a working Pokédex. It's plain HTML, CSS and JavaScript,
with nothing to install or build.

### Usage

Open `index.html` in a browser.

### Files

| File | What it is |
| --- | --- |
| `index.html` | Homepage, with a random Pokémon |
| `viewer.html` | One Pokémon, such as `viewer.html?name=pikachu` |
| `pokemon.html` | The full list, with search and filters |
| `js/` | `pokemon.js` loads the data, `pokedex.js` draws the Pokédex, and the rest belong to one page or feature |
| `static/` | Styles, fonts and the icon |
| `tests/` | Unit tests and browser tests |

Pokémon data comes from [PokéAPI](https://pokeapi.co/), and the pictures from
its [sprites repository](https://github.com/PokeAPI/sprites).

### Tests

Only the tests need anything installed: [Node](https://nodejs.org/) 24 or newer,
and Chrome.

```
npm install
npm test
```

`npm run test:unit` checks the search, filters and Pokédex logic with Node's
built-in test runner. `npm run test:browser` clicks through the site in Chrome
with [Playwright](https://playwright.dev/). Both use the sample data in
`tests/sample-data.js` instead of the real PokéAPI. GitHub runs them on every
push.

### Publishing

Every push to `main` runs the tests, and if they pass, GitHub publishes the site
to GitHub Pages. This needs **Settings > Pages > Source** set to
**GitHub Actions** once. The steps are in
`.github/workflows/test-and-publish.yml`.

All links are relative, so the site also works on any other static host.
