// Suggestions for the search box. The form also works without them, because
// the list page handles ?q=.
{
  const MAX_SUGGESTIONS = 6;

  const form = document.querySelector(".search");
  const input = form.querySelector("input");
  const list = form.querySelector(".search-suggestions");

  let names = [];
  let requested = false;
  let open = false;
  let active = -1; // highlighted suggestion, -1 for none
  let matches = [];

  function render() {
    matches = open ? searchNames(names, input.value).slice(0, MAX_SUGGESTIONS) : [];
    list.hidden = matches.length === 0;
    list.replaceChildren(...matches.map((name, index) => {
      const link = document.createElement("a");
      link.id = `suggestion-${index}`;
      link.href = viewerUrl(name);
      link.textContent = name;
      link.tabIndex = -1;
      link.setAttribute("role", "option");
      link.setAttribute("aria-selected", String(index === active));
      return link;
    }));
    input.setAttribute("aria-expanded", String(matches.length > 0));
    if (matches[active]) input.setAttribute("aria-activedescendant", `suggestion-${active}`);
    else input.removeAttribute("aria-activedescendant");
  }

  function close() {
    open = false;
    active = -1;
    render();
  }

  async function loadNames() {
    if (requested) return;
    requested = true;
    try {
      names = (await getPokemonList()).map((each) => each.name);
      render();
    } catch {
      requested = false; // try again on the next focus
    }
  }

  input.addEventListener("focus", () => {
    loadNames();
    open = true;
    render();
  });

  input.addEventListener("input", () => {
    loadNames();
    open = true;
    active = -1;
    render();
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      close();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault(); // keep the text cursor where it is
      open = true;
      if (matches.length > 0) {
        const down = event.key === "ArrowDown";
        // Wraps around at both ends.
        if (active === -1) active = down ? 0 : matches.length - 1;
        else active = (active + (down ? 1 : -1) + matches.length) % matches.length;
      }
      render();
    } else if (event.key === "Enter" && matches[active]) {
      event.preventDefault(); // open the highlighted pokemon instead of searching
      location.href = viewerUrl(matches[active]);
    }
  });

  // Keep focus in the text box so the list is still open for the click.
  list.addEventListener("mousedown", (event) => event.preventDefault());

  form.addEventListener("focusout", (event) => {
    if (!form.contains(event.relatedTarget)) close();
  });
}
