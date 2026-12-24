import { Layout } from "../../components/Layout.tsx";
import { Handlers, PageProps  } from "$fresh/server.ts";
import BackToTop from "../../islands/BackToTop.tsx";
import BrowseSelect from "../../islands/BrowseSelect.tsx";
import PokemonSearch from "../../islands/PokemonSearch.tsx";
import {
  getPokemonList,
  NATIONAL_DEX_SIZE,
  PokemonSummary,
  spriteUrl,
} from "../../utils/pokemon.ts";
import { normalizeName, searchNames } from "../../utils/search.ts";

const LETTERS = [..."abcdefghijklmnopqrstuvwxyz"];

// The last pokedex number in each generation, starting with generation 1.
const GENERATION_ENDS = [151, 251, 386, 493, 649, 721, 809, 905, NATIONAL_DEX_SIZE];

const GENERATIONS = GENERATION_ENDS.map((to, index) => ({
  number: String(index + 1),
  from: (GENERATION_ENDS[index - 1] ?? 0) + 1,
  to,
}));

const ALL_TITLE = "Select a Pokémon to view";

interface FilterLink {
  value: string;
  label: string;
  disabled?: boolean; // nothing matches it together with the other filter
}

const LETTER_LINKS: FilterLink[] = LETTERS.map((letter) => ({
  value: letter,
  label: letter.toUpperCase(),
}));

const GENERATION_LINKS: FilterLink[] = [
  ...GENERATIONS.map(({ number }) => ({ value: number, label: `Gen ${number}` })),
  { value: "forms", label: "Forms" },
];

function inGeneration(id: number, gen: string): boolean {
  if (gen === "forms") return id > NATIONAL_DEX_SIZE;
  const generation = GENERATIONS.find((each) => each.number === gen);
  return !!generation && id >= generation.from && id <= generation.to;
}

interface PokemonList {
  pokemon: PokemonSummary[];
  title: string;
  range?: string;
  // The filters in use. Both can be on at once.
  letter?: string;
  gen?: string;
  letterLinks: FilterLink[];
  generationLinks: FilterLink[];
}

function browseUrl(letter?: string, gen?: string): string {
  const params = new URLSearchParams();
  if (letter) params.set("letter", letter);
  if (gen) params.set("gen", gen);
  // Filtered urls start with "?" because Fresh marks every link to /pokemon as
  // the current page, whatever its query says.
  return params.size > 0 ? `?${params}` : "/pokemon";
}

export const handler: Handlers<PokemonList> = {
  async GET(req, ctx) {
    const params = new URL(req.url).searchParams;
    const all = await getPokemonList();

    const query = params.get("q")?.trim();
    if (query) {
      const names = all.map((each) => each.name);
      // Go straight to the pokemon when the search is an exact name.
      const exact = normalizeName(query);
      if (names.includes(exact)) {
        return new Response(null, {
          status: 303,
          headers: { location: `/pokemon/${exact}` },
        });
      }
      const byName = new Map(all.map((each) => [each.name, each]));
      return ctx.render({
        pokemon: searchNames(names, query).map((name) => byName.get(name)!),
        title: `Pokémon matching "${query}"`,
        letterLinks: LETTER_LINKS,
        generationLinks: GENERATION_LINKS,
      });
    }

    // Anything that isn't a real letter or generation is ignored.
    const letter = LETTERS.find((each) => each === params.get("letter")?.toLowerCase());
    const gen = GENERATION_LINKS.find((each) => each.value === params.get("gen"))?.value;
    const generation = GENERATIONS.find((each) => each.number === gen);

    const inGen = gen ? all.filter(({ id }) => inGeneration(id, gen)) : all;
    const inLetter = letter ? all.filter(({ name }) => name.startsWith(letter)) : all;

    // The filter in use is never disabled, so it can always be turned off.
    const letterLinks = LETTER_LINKS.map((link) => ({
      ...link,
      disabled: link.value !== letter &&
        !inGen.some(({ name }) => name.startsWith(link.value)),
    }));
    const generationLinks = GENERATION_LINKS.map((link) => ({
      ...link,
      disabled: link.value !== gen &&
        !inLetter.some(({ id }) => inGeneration(id, link.value)),
    }));

    let pokemon = inGen;
    let title = ALL_TITLE;
    let range: string | undefined;

    if (generation) {
      const { number, from, to } = generation;
      title = `Generation ${number}`;
      range = `#${from} to #${to}`;
    } else if (gen === "forms") {
      title = "Alternate forms";
    }

    if (letter) {
      pokemon = pokemon
        .filter(({ name }) => name.startsWith(letter))
        .sort((a, b) => a.name.localeCompare(b.name));
      title = `${gen ? title : "Pokémon"} starting with ${letter.toUpperCase()}`;
    }

    return ctx.render({ pokemon, title, range, letter, gen, letterLinks, generationLinks });
  },
};

export default function Page({ data }: PageProps<PokemonList>) {
  const { pokemon, title, range, letter, gen, letterLinks, generationLinks } = data;
  const meta = {
    title: title === ALL_TITLE ? "All Pokémon" : title,
    description: "Browse every Pokémon by letter or generation, or search for one by name.",
  };

  // Each link keeps the other filter. The link in use turns its own filter off.
  const indexLinks = (
    links: FilterLink[],
    current: string | undefined,
    urlFor: (value?: string) => string,
  ) => (
    <ul>
      {links.map(({ value, label, disabled }) => (
        <li key={value}>
          {disabled ? <a role="link" aria-disabled="true">{label}</a> : (
            <a
              href={urlFor(value === current ? undefined : value)}
              aria-current={value === current ? "page" : undefined}
            >
              {label}
            </a>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <Layout {...meta} current="all">
      <section class='w-full py-4'>
          <h1 class='text-2xl text-center underline'>{title}</h1>
          {range && <p>{range}</p>}
          <div class='flex justify-center p-4'>
            <PokemonSearch />
          </div>
          {/* Phones get the dropdowns, wider screens get the links. */}
          <div class="browse-selects">
            <BrowseSelect
              label="Pokémon by letter"
              param="letter"
              allLabel="All letters"
              options={letterLinks}
              current={letter}
              otherFilter={gen && `gen=${gen}`}
            />
            <BrowseSelect
              label="Pokémon by generation"
              param="gen"
              allLabel="All gens"
              options={generationLinks}
              current={gen}
              otherFilter={letter && `letter=${letter}`}
            />
          </div>
          <nav class="index-links" aria-label="Pokémon by letter">
            {indexLinks(letterLinks, letter, (value) => browseUrl(value, gen))}
          </nav>
          <nav class="index-links" aria-label="Pokémon by generation">
            {indexLinks(generationLinks, gen, (value) => browseUrl(letter, value))}
          </nav>
          {(letter || gen) && pokemon.length > 0 && <p class="see-all"><a class='underline' href='/pokemon'>See all Pokémon</a></p>}
          {pokemon.length === 0 && <p>No Pokémon found. <a class='underline' href='/pokemon'>See all Pokémon</a></p>}
          <section class='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'>
            {pokemon.map(({ id, name }) => (
              <a key={id} class="list-entry" href={`/pokemon/${name}`}>
                <img class="list-sprite" src={spriteUrl(id)} alt="" width="56" height="56" loading="lazy" />
                <span class="list-number">#{id}</span>
                <span class="list-name">{name}</span>
              </a>
            ))}
          </section>
          <BackToTop />
      </section>
    </Layout>
  );
}
