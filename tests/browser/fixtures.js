import { test as base } from "@playwright/test";
import { LIST_RESPONSE, pokemonResponse } from "../sample-data.js";

export { expect } from "@playwright/test";

const API = "https://pokeapi.co/api/v2/pokemon";
const headers = { "access-control-allow-origin": "*" };

const PICTURE = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><circle cx="48" cy="48" r="40"/></svg>`;

// Every test gets a page that uses the sample data instead of the internet.
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route((url) => url.hostname !== "127.0.0.1", (route) => route.abort());
    await page.route("https://raw.githubusercontent.com/PokeAPI/**", (route) =>
      route.fulfill({ contentType: "image/svg+xml", body: PICTURE }));
    await page.route(`${API}?*`, (route) => route.fulfill({ headers, json: LIST_RESPONSE }));
    await page.route(`${API}/*`, (route) => {
      // The homepage picks from every number, and the sample only has a few.
      const nameOrId = route.request().url().split("/").at(-1);
      const pokemon = pokemonResponse(nameOrId) ??
        (/^\d+$/.test(nameOrId) ? pokemonResponse("pikachu") : undefined);
      return pokemon
        ? route.fulfill({ headers, json: pokemon })
        : route.fulfill({ headers, status: 404, body: "Not Found" });
    });
    await use(page);
  },
});

// Makes every request to PokeAPI fail, as if it were down.
export async function breakPokeApi(page) {
  await page.route("https://pokeapi.co/**", (route) => route.abort());
}
