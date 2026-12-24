import { useRef, useState } from "preact/hooks";
import { searchNames } from "../utils/search.ts";

const MAX_SUGGESTIONS = 6;

// Without JavaScript this is still a working form: /pokemon handles ?q=.
export default function PokemonSearch() {
  const [names, setNames] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1); // highlighted suggestion, -1 for none
  const requested = useRef(false);

  async function loadNames() {
    if (requested.current) return;
    requested.current = true;
    try {
      const resp = await fetch("/api/pokemon-names");
      if (!resp.ok) throw new Error(`Status ${resp.status}`);
      setNames(await resp.json());
    } catch {
      requested.current = false; // try again on the next focus
    }
  }

  const matches = open ? searchNames(names, query).slice(0, MAX_SUGGESTIONS) : [];

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault(); // keep the text cursor where it is
      setOpen(true);
      if (matches.length === 0) return;
      const down = event.key === "ArrowDown";
      // Wraps around at both ends.
      if (active === -1) setActive(down ? 0 : matches.length - 1);
      else setActive((active + (down ? 1 : -1) + matches.length) % matches.length);
    } else if (event.key === "Enter" && matches[active]) {
      event.preventDefault(); // open the highlighted pokemon instead of searching
      location.href = `/pokemon/${matches[active]}`;
    }
  }

  return (
    <form
      class="search"
      action="/pokemon"
      method="get"
      role="search"
      onFocusOut={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
          setActive(-1);
        }
      }}
    >
      <div class="search-field">
        <input
          type="search"
          name="q"
          aria-label="Search for a Pokémon"
          placeholder="Search for a Pokémon"
          autocomplete="off"
          autocapitalize="none"
          spellcheck={false}
          required
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={matches.length > 0}
          aria-controls="search-suggestions"
          aria-activedescendant={matches[active] ? `suggestion-${active}` : undefined}
          value={query}
          onKeyDown={onKeyDown}
          onFocus={() => {
            loadNames();
            setOpen(true);
          }}
          onInput={(event) => {
            loadNames();
            setQuery(event.currentTarget.value);
            setActive(-1);
            setOpen(true);
          }}
        />
        {matches.length > 0 && (
          <div
            id="search-suggestions"
            class="search-suggestions"
            role="listbox"
            aria-label="Suggestions"
            // Keep focus in the text box so the list is still open for the click.
            onMouseDown={(event) => event.preventDefault()}
          >
            {matches.map((name, index) => (
              <a
                key={name}
                id={`suggestion-${index}`}
                role="option"
                aria-selected={index === active}
                tabIndex={-1}
                href={`/pokemon/${name}`}
              >
                {name}
              </a>
            ))}
          </div>
        )}
      </div>
      <button class="chunky-button" type="submit">Search</button>
    </form>
  );
}
