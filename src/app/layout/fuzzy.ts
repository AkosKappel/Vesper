/** Without accents and capitals, so that "blizenci" finds "Blíženci". */
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** How well a text answers a search, 0 for not at all. Forgives accents and small typing errors. */
export function fuzzyScore(query: string, text: string): number {
  const [wanted, given] = [plain(query.trim()), plain(text)];
  if (!wanted || given.startsWith(wanted)) return 4;
  const words = given.split(/[^\p{L}\p{N}]+/u);
  if (words.some((word) => word.startsWith(wanted))) return 3;
  if (given.includes(wanted)) return 2;

  const allowed = wanted.length < 4 ? 0 : wanted.length < 7 ? 1 : 2;
  return allowed && words.some((word) => mistakes(wanted, word) <= allowed) ? 1 : 0;
}

/** The best matches first. Equal ones keep their order. */
export function fuzzyFilter<T extends { name: string }>(query: string, items: T[]): T[] {
  return items
    .map((item) => ({ item, score: fuzzyScore(query, item.name) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

/** Letters to change, add, leave out or swap until `typed` is the beginning of `word`. */
function mistakes(typed: string, word: string): number {
  const rows = [Array.from({ length: word.length + 1 }, (_, column) => column)];
  for (let i = 1; i <= typed.length; i++) {
    rows.push([i]);
    for (let j = 1; j <= word.length; j++) {
      const same = typed[i - 1] === word[j - 1];
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + (same ? 0 : 1),
      );
      const swapped =
        i > 1 && j > 1 && typed[i - 1] === word[j - 2] && typed[i - 2] === word[j - 1];
      if (swapped) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
    }
  }
  return Math.min(...rows[typed.length]);
}
