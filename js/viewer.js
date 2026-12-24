// Shows the pokemon named in the address: viewer.html?name=pikachu
// Without a name it picks one from generation 1, or from all of them with
// viewer.html?random
{
  const GENERATION_1_SIZE = 151;

  const container = document.querySelector("#pokedexLayout");
  const notice = document.querySelector(".notice[role=alert]");

  let latest = 0; // so a slow answer can't replace a newer one

  async function showFromAddress() {
    const request = ++latest;
    const params = new URLSearchParams(location.search);
    const name = normalizeName(params.get("name") ?? "");
    const highest = params.has("random") ? NATIONAL_DEX_SIZE : GENERATION_1_SIZE;

    try {
      const entry = await getPokedexEntry(name || randomPokemonId(highest));
      if (request !== latest) return;
      if (!entry) {
        showNotice("Pokémon not found");
        return;
      }

      // Put a random pick in the address, so it's the same one after a refresh
      // or when the link is shared.
      if (!name) changeAddress("replaceState", viewerUrl(entry.pokemon.name));

      container.hidden = false;
      notice.hidden = true;
      showPokemon(container, entry);
      document.title = `${displayName(entry.pokemon.name)} | Pokédex`;
    } catch (error) {
      if (request !== latest) return;
      console.error("Could not load the pokemon", error);
      showNotice("Couldn't load this Pokémon. Please try again in a moment.");
    }
  }

  // Browsers can refuse this when the page is opened straight from a file.
  function changeAddress(method, url) {
    try {
      history[method](null, "", url);
      return true;
    } catch {
      return false;
    }
  }

  function showNotice(message) {
    container.hidden = true;
    notice.hidden = false;
    notice.querySelector("h1").textContent = message;
    document.title = `${message.split(".")[0]} | Pokédex`;
  }

  // The arrows change the pokemon without reloading the page.
  container.addEventListener("click", (event) => {
    const arrow = event.target.closest(".nav-arrow");
    const newTab = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
    if (!arrow || newTab) return;
    // If the address can't be changed, the link opens as usual.
    if (!changeAddress("pushState", arrow.href)) return;
    event.preventDefault();
    showFromAddress();
  });
  addEventListener("popstate", showFromAddress);

  drawPokedex(container);
  showFromAddress();
}
