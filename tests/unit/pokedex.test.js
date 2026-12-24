import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "./load.js";

const { nameFontSize, PICTURE, pictureLayout, spriteBounds, SPRITE_BOUNDS, SPRITE_SIZE } = load(
  ["sprite-bounds", "pokemon", "pokedex"],
  ["nameFontSize", "PICTURE", "pictureLayout", "spriteBounds", "SPRITE_BOUNDS", "SPRITE_SIZE"],
);

test("longer names get smaller text", () => {
  assert.equal(nameFontSize("mew"), 24);
  assert.equal(nameFontSize("pikachu"), 24);
  assert.equal(nameFontSize("bulbasaur"), 20);
  assert.equal(nameFontSize("crabominable"), 16);
});

test("names with hyphens can use two lines", () => {
  // Too long for one line at this size.
  assert.equal(nameFontSize("charizard-mega-x"), 17);
});

test("every pokemon is centered and fits on the screen", () => {
  const ids = Object.keys(SPRITE_BOUNDS).map(Number);
  assert.ok(ids.length > 1000);
  for (const id of ids) {
    const [left, top, width, height] = spriteBounds(id);
    const { size, x, y } = pictureLayout(id);
    const scale = size / SPRITE_SIZE;
    assert.ok(width * scale <= PICTURE.width + 0.01, `#${id} is too wide`);
    assert.ok(height * scale <= PICTURE.height + 0.01, `#${id} is too tall`);
    // Where the middle of the drawing ends up, from the middle of the screen.
    assert.ok(Math.abs((left + width / 2 - SPRITE_SIZE / 2) * scale + x) < 0.01, `#${id} is off center`);
    assert.ok(Math.abs((top + height / 2 - SPRITE_SIZE / 2) * scale + y) < 0.01, `#${id} is off center`);
  }
});

test("small pokemon are enlarged no more than the maximum", () => {
  assert.equal(pictureLayout(1).size, SPRITE_SIZE * PICTURE.maxScale);
});

test("a pokemon without measurements still gets a picture that fits", () => {
  const { size, x, y } = pictureLayout(99999);
  assert.equal(size, PICTURE.height);
  assert.deepEqual([x, y], [0, 0]);
});
