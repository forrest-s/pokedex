import { readFileSync } from "node:fs";

// The site's scripts are plain <script> files without exports. This runs them
// together, the way a page does, and returns the functions asked for. Browser
// features such as fetch can be replaced through `globals`.
export function load(files, names, globals = {}) {
  const code = files
    .map((file) => readFileSync(new URL(`../../js/${file}.js`, import.meta.url), "utf8"))
    .join("\n");
  const run = new Function(...Object.keys(globals), `${code}\nreturn { ${names.join(", ")} };`);
  return run(...Object.values(globals));
}
