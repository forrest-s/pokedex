// Pokemon data and names. Shared by every page.

const API = "https://pokeapi.co/api/v2/pokemon";

// The national pokedex runs from 1 to 1025. Later entries are alternate forms.
const NATIONAL_DEX_SIZE = 1025;

// Sprites are square, with sides of this many pixels.
const SPRITE_SIZE = 96;

const LIST_KEY = "pokemon-list";

// Every pokemon in pokedex order, as { id, name }. It's kept until the tab is
// closed, so only the first page has to wait for it.
async function getPokemonList() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(LIST_KEY));
    if (saved) return saved;
  } catch {
    // Storage can be turned off. The list is loaded again instead.
  }

  const resp = await fetch(`${API}?limit=100000&offset=0`);
  if (!resp.ok) throw new Error(`Pokemon list returned ${resp.status}`);
  const { results } = await resp.json();
  const list = results.map(({ name, url }) => ({
    name,
    // The list has no id field, but every url ends in one: .../pokemon/25/
    id: Number(url.split("/").slice(-2)[0]),
  }));

  try {
    sessionStorage.setItem(LIST_KEY, JSON.stringify(list));
  } catch {
    // Not saved, which only makes the next page slower.
  }
  return list;
}

// The pokemon either side of this one, wrapping around at both ends.
// Ids can't be used because they jump from 1025 to 10001.
async function getNeighbours(name) {
  try {
    const names = (await getPokemonList()).map((each) => each.name);
    const index = names.indexOf(name);
    if (index === -1) return {};
    return {
      previous: names[(index - 1 + names.length) % names.length],
      next: names[(index + 1) % names.length],
    };
  } catch (error) {
    // Still show the pokemon, just without arrows.
    console.error("Could not load the pokemon list", error);
    return {};
  }
}

// Returns null when there is no such pokemon.
async function getPokedexEntry(nameOrId) {
  if (!/^[a-z0-9-]+$/.test(nameOrId)) return null;
  const resp = await fetch(`${API}/${nameOrId}`);
  if (resp.status === 404) return null;
  if (!resp.ok) throw new Error(`Pokemon ${nameOrId} returned ${resp.status}`);
  const pokemon = await resp.json();
  return { pokemon, ...await getNeighbours(pokemon.name) };
}

function randomPokemonId(highest) {
  return Math.floor(Math.random() * highest) + 1;
}

// The only pokemon without a sprite are the ride modes of Koraidon and Miraidon,
// so those use the sprite of the pokemon itself.
function spriteId(id) {
  if (id >= 10264 && id <= 10267) return 1007;
  if (id >= 10268 && id <= 10271) return 1008;
  return id;
}

function spriteUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${spriteId(id)}.png`;
}

// Pokemon without measurements use the whole sprite.
function spriteBounds(id) {
  return SPRITE_BOUNDS[spriteId(id)] ?? [0, 0, SPRITE_SIZE, SPRITE_SIZE];
}

function viewerUrl(name) {
  return `viewer.html?name=${encodeURIComponent(name)}`;
}

function displayName(name) {
  return name[0].toUpperCase() + name.slice(1);
}

// Turns what people type ("Mr. Mime", "Farfetch'd") into PokeAPI's naming
// style ("mr-mime", "farfetchd").
function normalizeName(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/♀/g, "-f")
    .replace(/♂/g, "-m")
    .replace(/[.:'’]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

// Names that start with the query come first, then names that contain it.
function searchNames(names, text) {
  const query = normalizeName(text);
  if (!query) return [];
  return [
    ...names.filter((name) => name.startsWith(query)),
    ...names.filter((name) => !name.startsWith(query) && name.includes(query)),
  ];
}
