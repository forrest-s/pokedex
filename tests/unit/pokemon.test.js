import assert from "node:assert/strict";
import { test } from "node:test";
import { LIST_RESPONSE, pokemonResponse } from "../sample-data.js";
import { load } from "./load.js";

// Loads js/pokemon.js with a fake PokeAPI and empty browser storage.
function setUp({ listStatus = 200 } = {}) {
  const requests = [];
  const saved = new Map();
  const functions = load(
    ["pokemon"],
    ["getPokedexEntry", "getPokemonList", "randomPokemonId", "spriteUrl"],
    {
      console: { error() {} }, // failures here are on purpose
      fetch: async (url) => {
        requests.push(url);
        if (url.includes("?")) return Response.json(LIST_RESPONSE, { status: listStatus });
        const pokemon = pokemonResponse(url.split("/").at(-1));
        return pokemon ? Response.json(pokemon) : new Response("Not Found", { status: 404 });
      },
      sessionStorage: {
        getItem: (key) => saved.get(key) ?? null,
        setItem: (key, value) => saved.set(key, value),
      },
    },
  );
  return { ...functions, requests };
}

test("the list gets its ids from the urls, and is only loaded once", async () => {
  const { getPokemonList, requests } = setUp();
  const list = await getPokemonList();
  assert.deepEqual(list[0], { id: 1, name: "bulbasaur" });
  assert.deepEqual(await getPokemonList(), list);
  assert.equal(requests.length, 1);
});

test("a pokemon comes with the ones before and after it", async () => {
  const { getPokedexEntry } = setUp();
  const { pokemon, previous, next } = await getPokedexEntry("pikachu");
  assert.equal(pokemon.id, 25);
  assert.equal(previous, "arbok");
  assert.equal(next, "raichu");
});

test("the arrows wrap around at both ends of the list", async () => {
  const { getPokedexEntry } = setUp();
  assert.equal((await getPokedexEntry(1)).previous, "koraidon-limited-build");
  assert.equal((await getPokedexEntry("koraidon-limited-build")).next, "bulbasaur");
});

test("a pokemon still loads without arrows when the list fails", async () => {
  const { getPokedexEntry } = setUp({ listStatus: 500 });
  const { pokemon, previous, next } = await getPokedexEntry("pikachu");
  assert.equal(pokemon.name, "pikachu");
  assert.equal(previous, undefined);
  assert.equal(next, undefined);
});

test("unknown and impossible names give null", async () => {
  const { getPokedexEntry, requests } = setUp();
  assert.equal(await getPokedexEntry("missingno"), null);
  assert.equal(requests.length, 1);
  assert.equal(await getPokedexEntry("../type/1"), null);
  assert.equal(requests.length, 1, "an impossible name shouldn't be requested");
});

test("random picks stay between 1 and the highest number", (t) => {
  const { randomPokemonId } = setUp();
  t.mock.method(Math, "random", () => 0);
  assert.equal(randomPokemonId(151), 1);
  t.mock.method(Math, "random", () => 0.999999);
  assert.equal(randomPokemonId(151), 151);
});

test("the ride modes use Koraidon's and Miraidon's own picture", () => {
  const { spriteUrl } = setUp();
  assert.match(spriteUrl(25), /\/25\.png$/);
  assert.match(spriteUrl(10263), /\/10263\.png$/);
  assert.match(spriteUrl(10264), /\/1007\.png$/);
  assert.match(spriteUrl(10271), /\/1008\.png$/);
  assert.match(spriteUrl(10272), /\/10272\.png$/);
});
