import { Handlers } from "$fresh/server.ts";
import { randomPokemonId } from "../utils/pokemon.ts";

const GENERATION_1_SIZE = 151;

// Opens the pokedex on a random pokemon from generation 1.
export const handler: Handlers = {
  GET() {
    return new Response(null, {
      status: 303,
      headers: {
        location: `/pokemon/${randomPokemonId(GENERATION_1_SIZE)}`,
        "cache-control": "no-store",
      },
    });
  },
};
