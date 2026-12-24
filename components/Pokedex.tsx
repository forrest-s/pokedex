import { displayName, PokedexEntry, SPRITE_SIZE, spriteBounds, spriteUrl } from "../utils/pokemon.ts";

// The part of the screen a pokemon may fill, which leaves a small margin.
const PICTURE = { width: 97, height: 88, maxScale: 2 };

// Enlarges a sprite until the pokemon fills the screen, and centers it. Small
// ones stop at the maximum, so they stay smaller than big ones.
function pictureStyle(id: number) {
  const [left, top, width, height] = spriteBounds(id);
  const scale = Math.min(
    PICTURE.width / width,
    PICTURE.height / height,
    PICTURE.maxScale,
  );
  const offset = (start: number, length: number) =>
    ((SPRITE_SIZE / 2 - start - length / 2) * scale).toFixed(1);
  return {
    backgroundImage: `url(${spriteUrl(id)})`,
    backgroundSize: `${(SPRITE_SIZE * scale).toFixed(1)}px`,
    backgroundPosition: `calc(50% + ${offset(left, width)}px) calc(50% + ${offset(top, height)}px)`,
  };
}

const NAME_BOX = { width: 79, height: 30 };
const NAME_LINE_HEIGHT = 0.85;
const NAME_LETTER_WIDTH = 0.4; // every VT323 letter, at a font size of 1

// The largest font size, in pixels, at which a name fits its box. Names can
// only wrap after a hyphen.
function nameFontSize(name: string): number {
  const parts = name.split(/(?<=-)/).map((part) => part.length * NAME_LETTER_WIDTH);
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

export function Pokedex({ pokemon: data, previous, next }: PokedexEntry) {
  function createMoveDiv(move: string) {
    return <div className='blue-square'>{move}</div>;
  }
  
  // deno-lint-ignore no-explicit-any
  function createMoveDivs(moves: any[]) {
    const divs = moves.map((moveObj) => moveObj.move.name || '');
    while (divs.length < 8) {
      divs.push('');
    }
    return divs.slice(0, 8).map((move) => createMoveDiv(move));
  }
  
  const moveObjects = data.moves;
  const moveDivs = createMoveDivs(moveObjects);

  return (
      <div id="pokedex">
      {/* <!-- Left Panel --> */}
      <div id="left-panel">
        {/* <!-- Top lights --> */}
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
        {/* <!-- Center Screen --> */}
        <div class="screen-container">
          <div class="screen">
            <div class="top-screen-lights">
              <div class="mini-light red"></div>
              <div class="mini-light red"></div>
            </div>
            <div id="main-screen" style={pictureStyle(data.id)}></div>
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
        {/* <!-- Bottom Buttons --> */}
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
              <span id="name-screen" style={{ fontSize: `${nameFontSize(data.name)}px`, lineHeight: NAME_LINE_HEIGHT }}>{displayName(data.name)}</span>
            </div>
            <div class="right-nav-container">
              <div class="nav-button">
                <div class="nav-center-circle"></div>
                <div class="nav-button-vertical"></div>
                <div class="nav-button-horizontal">
                  <div class="border-top"></div>
                  <div class="border-bottom"></div>
                </div>
                {previous && <a class="nav-arrow nav-arrow-left" href={`/pokemon/${previous}`} aria-label={`Previous Pokémon: ${previous}`}></a>}
                {next && <a class="nav-arrow nav-arrow-right" href={`/pokemon/${next}`} aria-label={`Next Pokémon: ${next}`}></a>}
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
      {/* <!-- End of Left panel --> */}

      {/* <!-- Right-panel --> */}
      <div id="right-panel">
        {/* <!-- Blank container --> */}
        <div class="empty-container">
          <svg height="100%" width="100%">
            <polyline
              points="-2,41 138,41 158,76 250,76"
              style="fill: none; stroke: black; stroke-width: 3"
            />
          </svg>
        </div>
        {/* <!-- Top screen --> */}
        <div class="top-screen-container">
          <div id="about-screen" class="right-panel-screen">
            {/* PokeAPI gives height in decimetres and weight in hectograms. */}
            <dl>
              <div><dt>Height</dt><dd>{data.height / 10}m</dd></div>
              <div><dt>Weight</dt><dd>{data.weight / 10}kg</dd></div>
              <div><dt>Base XP</dt><dd>{data.base_experience ?? "unknown"}</dd></div>
              <div class="stat-wide"><dt>Abilities</dt><dd>{data.abilities.map((each) => each.ability.name).join(", ")}</dd></div>
            </dl>
          </div>
        </div>
        {/* <!-- Blue Buttons --> */}
        <div class="square-buttons-container">
          <div class="blue-squares-container">
            {moveDivs}
            {/* <div class="blue-square"></div>
            <div class="blue-square"></div>
            <div class="blue-square"></div>
            <div class="blue-square"></div>
            <div class="blue-square"></div>
            <div class="blue-square"></div>
            <div class="blue-square"></div>
            <div class="blue-square"></div>
            <div class="blue-square"></div>
            <div class="blue-square"></div> */}
          </div>
        </div>
        {/* <!-- Center Buttons --> */}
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
        {/* <!-- Bottom screens --> */}
        <div class="bottom-screens-container">
          <div id="type-screen" class="right-panel-screen">{data.types.reduce((acc, curr, idx, arr) => idx === arr.length - 1 ? `${acc}${curr.type.name}` : `${acc}${curr.type.name}, `, '')}</div>
          <div id="id-screen" class="right-panel-screen">#{data.id}</div>
        </div>
      </div>
    </div>
  );
}
