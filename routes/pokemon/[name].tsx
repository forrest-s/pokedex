import { Handlers, PageProps } from "$fresh/server.ts";
import { Layout } from '../../components/Layout.tsx';
import { Pokedex } from "../../components/Pokedex.tsx";
import { displayName, getPokedexEntry, PokedexEntry } from "../../utils/pokemon.ts";

export const handler: Handlers<PokedexEntry | null> = {
  async GET(_, ctx) {
    const entry = await getPokedexEntry(ctx.params.name);
    return ctx.render(entry, { status: entry ? 200 : 404 });
  },
};

export default function Page({ data: entry }: PageProps<PokedexEntry | null>) {
  if (!entry) {
    return (
      <Layout title="Pokémon not found">
        <section class="p-8">
          <h1 class="text-2xl">Pokémon not found</h1>
          <p><a class="underline" href="/pokemon">See all Pokémon</a></p>
        </section>
      </Layout>
    );
  }

  const title = displayName(entry.pokemon.name);
  const meta = {
    title,
    description: `${title}'s height, weight, types, abilities and moves.`,
  };

  return (
      <Layout {...meta} current="viewer">
        <article id='pokedexLayout'>
          <Pokedex {...entry} />
        </article>
      </Layout>
  );
}
