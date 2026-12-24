import { breakPokeApi, expect, test } from "./fixtures.js";

const pokedexName = (page) => page.locator("#name-screen");
const listNames = (page) => page.locator(".list-name");

test("search suggestions can be picked with the arrow keys", async ({ page }) => {
  await page.goto("index.html");
  const search = page.getByRole("combobox", { name: "Search for a Pokémon" });
  await search.pressSequentially("char");
  await expect(page.getByRole("option")).toHaveText([
    "charmander",
    "charmeleon",
    "charizard",
    "charizard-mega-x",
    "pecharunt", // contains it, so it comes last
  ]);

  await search.press("ArrowDown");
  await search.press("ArrowDown");
  await expect(page.getByRole("option", { selected: true })).toHaveText("charmeleon");
  await search.press("Enter");

  await expect(page).toHaveURL(/viewer\.html\?name=charmeleon$/);
  await expect(page).toHaveTitle("Charmeleon | Pokédex");
});

test("the pokedex arrows and the Back button change the pokemon", async ({ page }) => {
  await page.goto("viewer.html?name=pikachu");
  await expect(pokedexName(page)).toHaveText("Pikachu");
  await expect(page.locator("#about-screen")).toContainText("0.4m");
  await expect(page.locator("#about-screen")).toContainText("6kg");
  await expect(page.locator("#id-screen")).toHaveText("#25");

  await page.getByRole("link", { name: "Next Pokémon" }).click();
  await expect(pokedexName(page)).toHaveText("Raichu");
  await expect(page).toHaveURL(/name=raichu$/);

  await page.goBack();
  await expect(pokedexName(page)).toHaveText("Pikachu");

  await page.getByRole("link", { name: "Previous Pokémon" }).click();
  await expect(pokedexName(page)).toHaveText("Arbok");
});

test("letter and generation work together and gray out dead ends", async ({ page }) => {
  await page.goto("pokemon.html");
  const letters = page.getByRole("navigation", { name: "Pokémon by letter" });
  const generations = page.getByRole("navigation", { name: "Pokémon by generation" });

  await generations.getByRole("link", { name: "Gen 1" }).click();
  await expect(letters.getByRole("link", { name: "X", exact: true })).toBeDisabled();
  await letters.getByRole("link", { name: "A", exact: true }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Generation 1 starting with A");
  await expect(listNames(page)).toHaveText(["abra", "arbok"]);
  await expect(generations.getByRole("link", { name: "Gen 2" })).toBeEnabled();
  await expect(generations.getByRole("link", { name: "Gen 3" })).toBeDisabled();

  // Clicking the filter in use turns it off and keeps the other one.
  await generations.getByRole("link", { name: "Gen 1" }).click();
  await expect(listNames(page)).toHaveText(["abra", "aipom", "arbok"]);
});

test("the back to top button appears after scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 500 });
  await page.goto("pokemon.html");
  const button = page.getByRole("button", { name: "Back to top" });
  await expect(listNames(page).first()).toBeVisible();
  await expect(button).toBeHidden();

  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await button.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(button).toBeHidden();
});

test("clear messages for an unknown pokemon and when PokeAPI is down", async ({ page }) => {
  await page.goto("viewer.html?name=missingno");
  await expect(page.getByRole("alert")).toContainText("Pokémon not found");
  await expect(page.locator("#pokedex")).toBeHidden();

  await breakPokeApi(page);
  await page.goto("viewer.html?name=pikachu");
  await expect(page.getByRole("alert")).toContainText("Couldn't load this Pokémon");

  // The homepage leaves out the pokedex and keeps everything else.
  await page.goto("index.html");
  await expect(page.locator("#pokedex")).toBeHidden();
  await expect(page.getByRole("link", { name: "snorlax" })).toBeVisible();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test("the dropdowns replace the links and filter the list", async ({ page }) => {
    await page.goto("pokemon.html?gen=1");
    const letter = page.getByRole("combobox", { name: "Pokémon by letter" });
    const generation = page.getByRole("combobox", { name: "Pokémon by generation" });
    await expect(page.getByRole("navigation", { name: "Pokémon by letter" })).toBeHidden();
    await expect(generation).toHaveValue("1");
    await expect(letter.getByRole("option", { name: "X", exact: true })).toBeDisabled();

    await letter.selectOption("C");
    await expect(page).toHaveURL(/letter=c&gen=1$/);
    await expect(listNames(page)).toHaveText(["charizard", "charmander", "charmeleon"]);

    await page.goBack();
    await expect(letter).toHaveValue("");
    await expect(generation).toHaveValue("1");
  });
});
