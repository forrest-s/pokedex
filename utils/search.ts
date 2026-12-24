// Shared by the server and the search island, so keep this free of server code.

// Turns what people type ("Mr. Mime", "Farfetch'd") into PokeAPI's naming
// style ("mr-mime", "farfetchd").
export function normalizeName(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/♀/g, "-f")
    .replace(/♂/g, "-m")
    .replace(/[.:'’]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

// Names that start with the query come first, then names that contain it.
export function searchNames(names: string[], text: string): string[] {
  const query = normalizeName(text);
  if (!query) return [];
  return [
    ...names.filter((name) => name.startsWith(query)),
    ...names.filter((name) => !name.startsWith(query) && name.includes(query)),
  ];
}
