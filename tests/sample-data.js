// A small stand-in for PokeAPI, so the tests are quick and don't fail when the
// real one is down. Names and ids are real.

export const POKEMON = [
  [1, "bulbasaur"],
  [4, "charmander"],
  [5, "charmeleon"],
  [6, "charizard"],
  [24, "arbok"],
  [25, "pikachu"],
  [26, "raichu"],
  [63, "abra"],
  [122, "mr-mime"],
  [151, "mew"],
  [152, "chikorita"],
  [190, "aipom"],
  [250, "ho-oh"],
  [386, "deoxys-normal"],
  [716, "xerneas"],
  [1025, "pecharunt"],
  [10034, "charizard-mega-x"],
  [10264, "koraidon-limited-build"],
].map(([id, name]) => ({ id, name }));

// The same shape as https://pokeapi.co/api/v2/pokemon?limit=100000
export const LIST_RESPONSE = {
  count: POKEMON.length,
  results: POKEMON.map(({ id, name }) => ({
    name,
    url: `https://pokeapi.co/api/v2/pokemon/${id}/`,
  })),
};

// The same shape as https://pokeapi.co/api/v2/pokemon/pikachu, with only the
// parts the site uses. Returns undefined for a pokemon that isn't in the list.
export function pokemonResponse(nameOrId) {
  const found = POKEMON.find(({ id, name }) =>
    name === nameOrId || String(id) === String(nameOrId)
  );
  return found && {
    ...found,
    height: 4,
    weight: 60,
    base_experience: 112,
    types: [{ type: { name: "electric" } }],
    abilities: [{ ability: { name: "static" } }, { ability: { name: "lightning-rod" } }],
    moves: [{ move: { name: "mega-punch" } }, { move: { name: "pay-day" } }],
  };
}
