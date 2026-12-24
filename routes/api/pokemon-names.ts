import { Handlers } from "$fresh/server.ts";
import { getPokemonNames } from "../../utils/pokemon.ts";

export const handler: Handlers = {
  async GET() {
    try {
      return Response.json(await getPokemonNames(), {
        headers: { "cache-control": "public, max-age=3600" },
      });
    } catch (error) {
      console.error("Could not load the pokemon list", error);
      return Response.json([], { status: 502 });
    }
  },
};
