import { Handlers } from "$fresh/server.ts";
import { randomPokemonId } from "../utils/pokemon.ts";

export const handler: Handlers = {
  GET() {
    return new Response(null, {
      status: 303,
      headers: {
        location: `/pokemon/${randomPokemonId()}`,
        "cache-control": "no-store",
      },
    });
  },
};
