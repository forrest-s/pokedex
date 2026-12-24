// The list of every pokemon, with its filters:
// pokemon.html?letter=a&gen=1 or pokemon.html?q=char
{
  const ALL_TITLE = "Select a Pokémon to view";

  const byId = (id) => document.getElementById(id);

  const params = new URLSearchParams(location.search);
  const query = (params.get("q") ?? "").trim();
  // Both filters can be on at once. Anything that isn't a real letter or
  // generation is ignored, and so are the filters during a search.
  const letter = query ? undefined : findOption(LETTER_OPTIONS, params.get("letter"));
  const gen = query ? undefined : findOption(GEN_OPTIONS, params.get("gen"));

  function showTitle() {
    let title = ALL_TITLE;
    const generation = GENERATIONS.find((each) => each.number === gen);

    if (query) {
      title = `Pokémon matching "${query}"`;
    } else if (generation) {
      title = `Generation ${gen}`;
      byId("browse-range").textContent = `#${generation.from} to #${generation.to}`;
      byId("browse-range").hidden = false;
    } else if (gen === "forms") {
      title = "Alternate forms";
    }
    if (letter) {
      title = `${gen ? title : "Pokémon"} starting with ${letter.toUpperCase()}`;
    }

    byId("browse-title").textContent = title;
    document.title = `${title === ALL_TITLE ? "All Pokémon" : title} | Pokédex`;
  }

  // Draws one filter as links and as a dropdown. Options for which hasMatches
  // returns false are grayed out, except the one in use, so it can always be
  // turned off.
  function showFilter({ links, select, options, current, allLabel, urlFor, hasMatches }) {
    const isDisabled = ({ value }) => value !== current && !hasMatches(value);

    byId(links).replaceChildren(...options.map((option) => {
      const link = document.createElement("a");
      link.textContent = option.label;
      if (isDisabled(option)) {
        link.setAttribute("role", "link");
        link.setAttribute("aria-disabled", "true");
      } else if (option.value === current) {
        link.href = urlFor(); // turns this filter off
        link.setAttribute("aria-current", "page");
      } else {
        link.href = urlFor(option.value);
      }
      const item = document.createElement("li");
      item.append(link);
      return item;
    }));

    const dropdown = byId(select);
    dropdown.replaceChildren(
      new Option(allLabel, ""),
      ...options.map((option) => {
        const choice = new Option(option.label, option.value);
        choice.disabled = isDisabled(option);
        return choice;
      }),
    );
    dropdown.value = current ?? "";
    dropdown.onchange = () => {
      const { value } = dropdown;
      // Put the old choice back, so the back button returns to a page whose
      // dropdown still matches its list.
      dropdown.value = current ?? "";
      location.href = urlFor(value);
    };
  }

  // Until the list has loaded, every option is available.
  function showFilters(all) {
    showFilter({
      links: "letter-links",
      select: "letter-select",
      options: LETTER_OPTIONS,
      current: letter,
      allLabel: "All letters",
      urlFor: (value) => browseUrl(value, gen),
      hasMatches: (value) => !all || filterPokemon(all, value, gen).length > 0,
    });
    showFilter({
      links: "gen-links",
      select: "gen-select",
      options: GEN_OPTIONS,
      current: gen,
      allLabel: "All gens",
      urlFor: (value) => browseUrl(letter, value),
      hasMatches: (value) => !all || filterPokemon(all, letter, value).length > 0,
    });
  }

  function findPokemon(all) {
    if (query) {
      const byName = new Map(all.map((each) => [each.name, each]));
      return searchNames([...byName.keys()], query).map((name) => byName.get(name));
    }
    return filterPokemon(all, letter, gen);
  }

  function showMessage(message) {
    byId("browse-message").textContent = message;
    byId("browse-message").hidden = !message;
  }

  function listEntry({ id, name }) {
    const entry = document.createElement("a");
    entry.className = "list-entry";
    entry.href = viewerUrl(name);

    const picture = document.createElement("img");
    picture.className = "list-sprite";
    picture.loading = "lazy"; // before src, or every picture loads at once
    picture.alt = "";
    picture.width = 56;
    picture.height = 56;
    picture.src = spriteUrl(id);

    const number = document.createElement("span");
    number.className = "list-number";
    number.textContent = `#${id}`;

    const label = document.createElement("span");
    label.className = "list-name";
    label.textContent = name;

    entry.append(picture, number, label);
    return entry;
  }

  async function showPage() {
    showTitle();
    showFilters();

    let all;
    // Only shows up when the list is slow, so it doesn't flash.
    const slow = setTimeout(() => showMessage("Loading Pokémon..."), 300);
    try {
      all = await getPokemonList();
    } catch (error) {
      console.error("Could not load the pokemon list", error);
      showMessage("Couldn't load the Pokémon. Please try again in a moment.");
      return;
    } finally {
      clearTimeout(slow);
    }

    // Go straight to the pokemon when the search is an exact name.
    const exact = normalizeName(query);
    if (all.some(({ name }) => name === exact)) {
      location.replace(viewerUrl(exact));
      return;
    }

    if (!query) showFilters(all);
    const pokemon = findPokemon(all);
    showMessage(pokemon.length === 0 ? "No Pokémon found." : "");
    byId("see-all").hidden = !letter && !gen && pokemon.length > 0;
    // The phone dropdowns have their own "All" choices, so phones only need
    // the link when there's nothing to show.
    byId("see-all").classList.toggle("see-all", pokemon.length > 0);
    byId("pokemon-list").replaceChildren(...pokemon.map(listEntry));
  }

  showPage();

  // The floating button that appears once the page is scrolled down.
  const topButton = document.querySelector(".back-to-top");
  const updateTopButton = () => {
    topButton.classList.toggle("back-to-top-visible", scrollY > 400);
  };
  updateTopButton(); // the browser may restore a scrolled position on Back
  addEventListener("scroll", updateTopButton, { passive: true });

  topButton.addEventListener("click", () => {
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    // The button is about to hide, so keyboard users continue from the header.
    document.querySelector(".site-name").focus({ preventScroll: true });
  });
}
