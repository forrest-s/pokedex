import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "./load.js";

const { normalizeName, searchNames } = load(["pokemon"], ["normalizeName", "searchNames"]);

test("typed names are turned into PokeAPI's style", () => {
  const examples = {
    "Pikachu": "pikachu",
    "  Mew  ": "mew",
    "Mr. Mime": "mr-mime",
    "Farfetch'd": "farfetchd",
    "Farfetch’d": "farfetchd",
    "Flabébé": "flabebe",
    "Nidoran♀": "nidoran-f",
    "Nidoran♂": "nidoran-m",
    "Type: Null": "type-null",
  };
  for (const [typed, expected] of Object.entries(examples)) {
    assert.equal(normalizeName(typed), expected);
  }
});

test("names that start with the search come before names that contain it", () => {
  const names = ["raichu", "pichu", "chikorita", "chimchar"];
  assert.deepEqual(searchNames(names, "chi"), ["chikorita", "chimchar"]);
  assert.deepEqual(searchNames(names, "ch"), ["chikorita", "chimchar", "raichu", "pichu"]);
});

test("a search without any letters finds nothing", () => {
  assert.deepEqual(searchNames(["mew"], ""), []);
  assert.deepEqual(searchNames(["mew"], "  ."), []);
});
