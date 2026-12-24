// The letter and generation filters on the list page. Nothing here touches the
// page itself, so it can be tested on its own.

// The last pokedex number in each generation, starting with generation 1.
const GENERATION_ENDS = [151, 251, 386, 493, 649, 721, 809, 905, NATIONAL_DEX_SIZE];

const GENERATIONS = GENERATION_ENDS.map((to, index) => ({
  number: String(index + 1),
  from: (GENERATION_ENDS[index - 1] ?? 0) + 1,
  to,
}));

const LETTER_OPTIONS = [..."abcdefghijklmnopqrstuvwxyz"].map((letter) => ({
  value: letter,
  label: letter.toUpperCase(),
}));

const GEN_OPTIONS = [
  ...GENERATIONS.map(({ number }) => ({ value: number, label: `Gen ${number}` })),
  { value: "forms", label: "Forms" },
];

// Returns undefined for anything that isn't one of the options.
function findOption(options, value) {
  return options.find((each) => each.value === (value ?? "").toLowerCase())?.value;
}

function inGeneration(id, gen) {
  if (gen === "forms") return id > NATIONAL_DEX_SIZE;
  const { from, to } = GENERATIONS.find((each) => each.number === gen);
  return id >= from && id <= to;
}

// Both filters are optional, and both can be on at once. The list is in pokedex
// order, or alphabetical when it's filtered by letter.
function filterPokemon(all, letter, gen) {
  const found = all.filter(({ id, name }) =>
    (!letter || name.startsWith(letter)) && (!gen || inGeneration(id, gen))
  );
  return letter ? found.sort((a, b) => a.name.localeCompare(b.name)) : found;
}

function browseUrl(letter, gen) {
  const filters = new URLSearchParams();
  if (letter) filters.set("letter", letter);
  if (gen) filters.set("gen", gen);
  const text = filters.toString();
  return text ? `pokemon.html?${text}` : "pokemon.html";
}
