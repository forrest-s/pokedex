import { SPRITE_BOUNDS, SpriteBounds } from "./sprite_bounds.ts";

const API = "https://pokeapi.co/api/v2/pokemon";

// The national pokedex runs from 1 to 1025. Later entries are alternate forms.
export const NATIONAL_DEX_SIZE = 1025;

// Sprites are square, with sides of this many pixels.
export const SPRITE_SIZE = 96;

export interface Pokemon {
  name: string;
  weight: number;
  forms: Array<{
    name: string;
    url: string;
  }>;
  location_area_encounters: string;
  is_default: boolean;
  types: Array<{
    slot: number;
    type: {
      name: string;
      url: string;
    };
  }>;
  stats: Array<{
    base_stat: number;
    effort: number;
    stat: {
      name: string;
      url: string;
    };
  }>;
  species: {
    name: string;
    url: string;
  };
  order: number;
  moves: Array<{
    move: {
      name: string;
      url: string;
    };
    version_group_details: Array<{
      level_learned_at: number;
      move_learn_method: {
        name: string;
        url: string;
      };
      version_group: {
        name: string;
        url: string;
      };
    }>;
  }>;
  id: number;
  held_items: Array<{
    item: {
      name: string;
      url: string;
    };
    version_details: Array<{
      rarity: number;
      version: {
        name: string;
        url: string;
      };
    }>;
  }>;
  height: number;
  abilities: Array<{
    ability: {
      name: string;
      url: string;
    };
    is_hidden: boolean;
    slot: number;
  }>;
  base_experience: number;
  game_indices: Array<{
    game_index: number;
    version: {
      name: string;
      url: string;
    };
  }>;
  sprites: {
    back_default: string;
    back_female: string;
    back_shiny: string;
    back_shiny_female: string;
    front_default: string;
    front_female: string;
    front_shiny: string;
    front_shiny_female: string;
    other: {
      dream_world: {
        front_default: string;
        front_female: string;
      };
      home: {
        front_default: string;
        front_female: string;
        front_shiny: string;
        front_shiny_female: string;
      };
      'official-artwork': {
        front_default: string;
        front_shiny: string;
      };
    };
    versions: {
      'generation-i': {
        'red-blue': {};
        yellow: {};
      };
      'generation-ii': {
        crystal: {};
        gold: {};
        silver: {};
      };
      'generation-iii': {
        emerald: {};
        'firered-leafgreen': {};
        'ruby-sapphire': {};
      };
      'generation-iv': {
        'diamond-pearl': {};
        'heartgold-soulsilver': {};
        platinum: {};
      };
      'generation-v': {
        'black-white': {};
      };
      'generation-vi': {
        'omegaruby-alphasapphire': {};
        'x-y': {};
      };
      'generation-vii': {
        icons: {};
        'ultra-sun-ultra-moon': {};
      };
      'generation-viii': {
        icons: {};
      };
    };
  };
}

export interface PokedexEntry {
  pokemon: Pokemon;
  previous?: string;
  next?: string;
}

export interface PokemonSummary {
  id: number;
  name: string;
}

// Every pokemon in pokedex order, kept for the life of the server.
let pokemonList: PokemonSummary[] | undefined;

export async function getPokemonList(): Promise<PokemonSummary[]> {
  if (!pokemonList) {
    const resp = await fetch(`${API}?limit=100000&offset=0`);
    if (!resp.ok) throw new Error(`Pokemon list returned ${resp.status}`);
    const { results }: { results: Array<{ name: string; url: string }> } = await resp.json();
    pokemonList = results.map(({ name, url }) => ({
      name,
      // The list has no id field, but every url ends in one: .../pokemon/25/
      id: Number(url.split("/").at(-2)),
    }));
  }
  return pokemonList;
}

export async function getPokemonNames(): Promise<string[]> {
  return (await getPokemonList()).map((each) => each.name);
}

// The pokemon either side of this one, wrapping around at both ends.
// Ids can't be used because they jump from 1025 to 10001.
async function getNeighbours(name: string) {
  try {
    const names = await getPokemonNames();
    const index = names.indexOf(name);
    if (index === -1) return {};
    return {
      previous: names.at(index - 1),
      next: names[(index + 1) % names.length],
    };
  } catch (error) {
    // Still show the pokemon, just without arrows.
    console.error("Could not load the pokemon list", error);
    return {};
  }
}

// Returns null when there is no such pokemon.
export async function getPokedexEntry(nameOrId: string | number): Promise<PokedexEntry | null> {
  const resp = await fetch(`${API}/${nameOrId}`);
  if (resp.status === 404) return null;
  if (!resp.ok) throw new Error(`Pokemon ${nameOrId} returned ${resp.status}`);
  const pokemon: Pokemon = await resp.json();
  return { pokemon, ...await getNeighbours(pokemon.name) };
}

export function randomPokemonId(highest = NATIONAL_DEX_SIZE): number {
  return Math.floor(Math.random() * highest) + 1;
}

// The only pokemon without a sprite are the ride modes of Koraidon and Miraidon,
// so those use the sprite of the pokemon itself.
function spriteId(id: number): number {
  if (id >= 10264 && id <= 10267) return 1007;
  if (id >= 10268 && id <= 10271) return 1008;
  return id;
}

export function spriteUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${spriteId(id)}.png`;
}

// Pokemon without measurements use the whole sprite.
export function spriteBounds(id: number): SpriteBounds {
  return SPRITE_BOUNDS[spriteId(id)] ?? [0, 0, SPRITE_SIZE, SPRITE_SIZE];
}

export function displayName(name: string): string {
  return name[0].toUpperCase() + name.slice(1);
}
