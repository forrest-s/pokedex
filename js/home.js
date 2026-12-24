// Shows a random pokemon on the homepage.
{
  const section = document.querySelector(".home-pokedex");
  const container = section.querySelector(".pokedex-container");
  const details = section.querySelector(".home-details");

  async function showRandomPokemon() {
    drawPokedex(container);
    try {
      const entry = await getPokedexEntry(randomPokemonId(NATIONAL_DEX_SIZE));
      if (!entry) throw new Error("The random pokemon doesn't exist");
      showPokemon(container, entry);
      details.href = viewerUrl(entry.pokemon.name);
      details.textContent = `See ${displayName(entry.pokemon.name)}'s stats and moves`;
    } catch (error) {
      // The rest of the page is still useful without the pokedex.
      console.error("Could not load a random pokemon", error);
      section.hidden = true;
    }
  }

  showRandomPokemon();
}
