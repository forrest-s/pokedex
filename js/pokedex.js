// Draws the pokedex and fills in a pokemon.

const POKEDEX_HTML = `
  <div id="pokedex">
  <!-- Left Panel -->
  <div id="left-panel">
    <!-- Top lights -->
    <div class="left-top-container">
      <svg height="100" width="225" class="left-svg">
        <polyline
          points="0,75 70,75 90,38 224,38"
          style="fill: none; stroke: black; stroke-width: 3"
        />
      </svg>
      <div class="lights-container">
        <div class="big-light-boarder">
          <div class="big-light blue">
            <div class="big-dot light-blue"></div>
          </div>
        </div>
        <div class="small-lights-container">
          <div class="small-light red">
            <div class="dot light-red"></div>
          </div>
          <div class="small-light yellow">
            <div class="dot light-yellow"></div>
          </div>
          <div class="small-light green">
            <div class="dot light-green"></div>
          </div>
        </div>
      </div>
    </div>
    <!-- Center Screen -->
    <div class="screen-container">
      <div class="screen">
        <div class="top-screen-lights">
          <div class="mini-light red"></div>
          <div class="mini-light red"></div>
        </div>
        <div id="main-screen"></div>
        <div class="bottom-screen-lights">
          <div class="small-light red">
            <div class="dot light-red"></div>
          </div>
          <div class="burger">
            <div class="line"></div>
            <div class="line"></div>
            <div class="line"></div>
            <div class="line"></div>
          </div>
        </div>
      </div>
    </div>
    <!-- Bottom Buttons -->
    <div class="buttons-container">
      <div class="upper-buttons-container">
        <div class="big-button"></div>
        <div class="long-buttons-container">
          <div class="long-button red"></div>
          <div class="long-button light-blue"></div>
        </div>
      </div>
      <div class="nav-buttons-container">
        <div class="dots-container">
          <div>.</div>
          <div>.</div>
        </div>
        <div class="name-box">
          <span id="name-screen"></span>
        </div>
        <div class="right-nav-container">
          <div class="nav-button">
            <div class="nav-center-circle"></div>
            <div class="nav-button-vertical"></div>
            <div class="nav-button-horizontal">
              <div class="border-top"></div>
              <div class="border-bottom"></div>
            </div>
            <a class="nav-arrow nav-arrow-left" hidden></a>
            <a class="nav-arrow nav-arrow-right" hidden></a>
          </div>
          <div class="bottom-right-nav-container">
            <div class="small-light red">
              <div class="dot light-red"></div>
            </div>
            <div class="dots-container">
              <div class="black-dot">.</div>
              <div class="black-dot">.</div>
              <div class="black-dot">.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- End of Left panel -->

  <!-- Right-panel -->
  <div id="right-panel">
    <!-- Blank container -->
    <div class="empty-container">
      <svg height="100%" width="100%">
        <polyline
          points="-2,41 138,41 158,76 250,76"
          style="fill: none; stroke: black; stroke-width: 3"
        />
      </svg>
    </div>
    <!-- Top screen -->
    <div class="top-screen-container">
      <div id="about-screen" class="right-panel-screen">
        <dl>
          <div><dt>Height</dt><dd id="stat-height">&nbsp;</dd></div>
          <div><dt>Weight</dt><dd id="stat-weight">&nbsp;</dd></div>
          <div><dt>Base XP</dt><dd id="stat-base-xp">&nbsp;</dd></div>
          <div class="stat-wide"><dt>Abilities</dt><dd id="stat-abilities">&nbsp;</dd></div>
        </dl>
      </div>
    </div>
    <!-- Blue Buttons -->
    <div class="square-buttons-container">
      <div class="blue-squares-container">
        <div class="blue-square"></div>
        <div class="blue-square"></div>
        <div class="blue-square"></div>
        <div class="blue-square"></div>
        <div class="blue-square"></div>
        <div class="blue-square"></div>
        <div class="blue-square"></div>
        <div class="blue-square"></div>
      </div>
    </div>
    <!-- Center Buttons -->
    <div class="center-buttons-container">
      <div class="center-left-container">
        <div class="small-reds-container">
          <div class="small-light red">
            <div class="dot light-red"></div>
          </div>
          <div class="small-light red">
            <div class="dot light-red"></div>
          </div>
        </div>
        <div class="white-squares-container">
          <div class="white-square"></div>
          <div class="white-square"></div>
        </div>
      </div>
      <div class="center-right-container">
        <div class="thin-buttons-container">
          <div class="thin-button"></div>
          <div class="thin-button"></div>
        </div>
        <div class="yellow-button yellow">
          <div class="big-dot light-yellow"></div>
        </div>
      </div>
    </div>
    <!-- Bottom screens -->
    <div class="bottom-screens-container">
      <div id="type-screen" class="right-panel-screen"></div>
      <div id="id-screen" class="right-panel-screen"></div>
    </div>
  </div>
    </div>
`;

const MOVES_SHOWN = 8;

// The part of the screen a pokemon may fill, which leaves a small margin.
const PICTURE = { width: 97, height: 88, maxScale: 2 };

const NAME_BOX = { width: 79, height: 30 };
const NAME_LINE_HEIGHT = 0.85;
const NAME_LETTER_WIDTH = 0.4; // every VT323 letter, at a font size of 1

// Puts a pokedex with empty screens inside the given element, so the page
// doesn't jump when the pokemon arrives.
function drawPokedex(container) {
  container.innerHTML = POKEDEX_HTML;
  container.querySelector("#pokedex").setAttribute("aria-busy", "true");
  showName(container, "loading...");
}

// Fills in the screens with an entry from getPokedexEntry.
function showPokemon(container, { pokemon, previous, next }) {
  const setText = (selector, text) => {
    container.querySelector(selector).textContent = text;
  };

  showPicture(container, pokemon.id);
  showName(container, pokemon.name);

  // PokeAPI gives height in decimetres and weight in hectograms.
  setText("#stat-height", `${pokemon.height / 10}m`);
  setText("#stat-weight", `${pokemon.weight / 10}kg`);
  setText("#stat-base-xp", pokemon.base_experience ?? "unknown");
  setText("#stat-abilities", pokemon.abilities.map((each) => each.ability.name).join(", "));
  setText("#type-screen", pokemon.types.map((each) => each.type.name).join(", "));
  setText("#id-screen", `#${pokemon.id}`);

  const moves = pokemon.moves.slice(0, MOVES_SHOWN).map((each) => each.move.name);
  container.querySelectorAll(".blue-square").forEach((square, index) => {
    square.textContent = moves[index] ?? "";
  });

  showArrow(container.querySelector(".nav-arrow-left"), "Previous", previous);
  showArrow(container.querySelector(".nav-arrow-right"), "Next", next);

  container.querySelector("#pokedex").removeAttribute("aria-busy");
}

function showArrow(arrow, label, name) {
  arrow.hidden = !name;
  if (!name) return;
  arrow.href = viewerUrl(name);
  arrow.setAttribute("aria-label", `${label} Pokémon: ${name}`);
}

function showName(container, name) {
  const screen = container.querySelector("#name-screen");
  screen.textContent = displayName(name);
  screen.style.fontSize = `${nameFontSize(name)}px`;
  screen.style.lineHeight = NAME_LINE_HEIGHT;
}

// The size to draw a sprite at, and how far to move it from the middle. This
// enlarges it until the pokemon fills the screen, and centers it. Small ones
// stop at the maximum, so they stay smaller than big ones.
function pictureLayout(id) {
  const [left, top, width, height] = spriteBounds(id);
  const scale = Math.min(
    PICTURE.width / width,
    PICTURE.height / height,
    PICTURE.maxScale,
  );
  return {
    size: SPRITE_SIZE * scale,
    x: (SPRITE_SIZE / 2 - left - width / 2) * scale,
    y: (SPRITE_SIZE / 2 - top - height / 2) * scale,
  };
}

function showPicture(container, id) {
  const { size, x, y } = pictureLayout(id);
  const { style } = container.querySelector("#main-screen");
  style.backgroundImage = `url(${spriteUrl(id)})`;
  style.backgroundSize = `${size.toFixed(1)}px`;
  style.backgroundPosition =
    `calc(50% + ${x.toFixed(1)}px) calc(50% + ${y.toFixed(1)}px)`;
}

// The largest font size, in pixels, at which a name fits its box. Names can
// only wrap after a hyphen.
function nameFontSize(name) {
  const parts = name.match(/[^-]*-|[^-]+$/g).map((part) => part.length * NAME_LETTER_WIDTH);
  for (const size of [24, 22, 20, 18, 17, 16, 15, 14, 13, 12]) {
    const lineWidth = NAME_BOX.width / size;
    let lines = 1;
    let used = 0;
    for (const part of parts) {
      if (used > 0 && used + part > lineWidth) {
        lines++;
        used = 0;
      }
      used += part;
    }
    const fits = parts.every((part) => part <= lineWidth);
    if (fits && lines * size * NAME_LINE_HEIGHT <= NAME_BOX.height) return size;
  }
  return 11;
}
