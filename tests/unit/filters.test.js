import assert from "node:assert/strict";
import { test } from "node:test";
import { POKEMON } from "../sample-data.js";
import { load } from "./load.js";

const { browseUrl, filterPokemon, findOption, GEN_OPTIONS, inGeneration, LETTER_OPTIONS } = load(
  ["pokemon", "filters"],
  ["browseUrl", "filterPokemon", "findOption", "GEN_OPTIONS", "inGeneration", "LETTER_OPTIONS"],
);

const names = (letter, gen) => filterPokemon(POKEMON, letter, gen).map((each) => each.name);

test("generations start and end at the right number", () => {
  assert.equal(inGeneration(1, "1"), true);
  assert.equal(inGeneration(151, "1"), true);
  assert.equal(inGeneration(152, "1"), false);
  assert.equal(inGeneration(152, "2"), true);
  assert.equal(inGeneration(1025, "9"), true);
  assert.equal(inGeneration(1025, "forms"), false);
  assert.equal(inGeneration(10001, "9"), false);
  assert.equal(inGeneration(10001, "forms"), true);
});

test("every pokemon from 1 to 1025 is in exactly one generation", () => {
  for (let id = 1; id <= 1025; id++) {
    const matches = GEN_OPTIONS.filter(({ value }) => inGeneration(id, value));
    assert.equal(matches.length, 1, `#${id} is in ${matches.length} generations`);
  }
});

test("no filters shows everything in pokedex order", () => {
  assert.deepEqual(names(), POKEMON.map((each) => each.name));
});

test("the letter filter is alphabetical", () => {
  assert.deepEqual(names("a"), ["abra", "aipom", "arbok"]);
});

test("both filters work together", () => {
  assert.deepEqual(names("a", "1"), ["abra", "arbok"]);
  assert.deepEqual(names("c", "forms"), ["charizard-mega-x"]);
  assert.deepEqual(names("x", "1"), []);
});

test("filtering leaves the original list alone", () => {
  const before = [...POKEMON];
  names("a", "1");
  assert.deepEqual(POKEMON, before);
});

test("only real letters and generations are accepted", () => {
  assert.equal(findOption(LETTER_OPTIONS, "A"), "a");
  assert.equal(findOption(LETTER_OPTIONS, "ab"), undefined);
  assert.equal(findOption(LETTER_OPTIONS, null), undefined);
  assert.equal(findOption(GEN_OPTIONS, "forms"), "forms");
  assert.equal(findOption(GEN_OPTIONS, "10"), undefined);
});

test("links only include the filters in use", () => {
  assert.equal(browseUrl(), "pokemon.html");
  assert.equal(browseUrl("a"), "pokemon.html?letter=a");
  assert.equal(browseUrl("", "1"), "pokemon.html?gen=1");
  assert.equal(browseUrl("a", "1"), "pokemon.html?letter=a&gen=1");
});
