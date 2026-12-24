import { Handlers, PageProps } from "$fresh/server.ts";
import { Layout } from "../components/Layout.tsx";
import { Pokedex } from "../components/Pokedex.tsx";
import PokemonSearch from "../islands/PokemonSearch.tsx";
import {
  displayName,
  getPokedexEntry,
  PokedexEntry,
  randomPokemonId,
  spriteUrl,
} from "../utils/pokemon.ts";

const FAVORITES = [
  { id: 1, name: "bulbasaur" },
  { id: 4, name: "charmander" },
  { id: 7, name: "squirtle" },
  { id: 25, name: "pikachu" },
  { id: 133, name: "eevee" },
  { id: 143, name: "snorlax" },
];

export const handler: Handlers<PokedexEntry | null> = {
  async GET(_, ctx) {
    try {
      return ctx.render(await getPokedexEntry(randomPokemonId()));
    } catch (error) {
      // The rest of the page is still useful without the pokedex.
      console.error("Could not load a random pokemon", error);
      return ctx.render(null);
    }
  },
};

export default function Home({ data: entry }: PageProps<PokedexEntry | null>) {
  const meta = {
    description: "Look up any Pokémon in a working Pokédex. Search by name, browse the full list, or meet a random one.",
  };

  return (
    <Layout {...meta} current="home">
      <div class="home">
        <section class="home-hero">
          <h1>Who's that Pokémon?</h1>
          <PokemonSearch />
          <div class="home-actions">
            <a class="chunky-button chunky-button-yellow" href="/random">Surprise me</a>
            <a class="chunky-button" href="/pokemon">Browse all Pokémon</a>
          </div>
        </section>

        {entry && (
          <section class="home-pokedex" aria-label="A random Pokémon">
            <Pokedex {...entry} />
            <a class="home-details" href={`/pokemon/${entry.pokemon.name}`}>
              See {displayName(entry.pokemon.name)}'s stats and moves
            </a>
          </section>
        )}

        <section class="home-favorites">
          <h2>Familiar faces</h2>
          <ul>
            {FAVORITES.map(({ id, name }) => (
              <li key={id}>
                <a href={`/pokemon/${name}`}>
                  <img src={spriteUrl(id)} alt="" width="96" height="96" />
                  <span>{name}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <footer class="home-footer">
          <p>
            Pokémon data from <a href="https://pokeapi.co/" target="_blank" rel="noopener">PokéAPI</a>.
            Pokédex artwork adapted from <a href="https://codepen.io/oryamne/pen/vYKXbgZ?editors=1100" target="_blank" rel="noopener">this CodePen</a> by oryamne.
          </p>
        </footer>
      </div>
    </Layout>
  );
}
