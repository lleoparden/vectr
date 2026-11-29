/**
 * Parses the dash field's text into a pattern.
 *
 * The field accepts the separators people actually type — spaces, commas, slashes — and drops
 * anything that is not a positive length, so "6, 3" and "6 3" both mean the same pattern. An empty
 * string is a solid stroke, which is why the caller removes the key rather than storing [].
 */
export function parseDashPattern(value: string): number[] {
  return value
    .split(/[ ,/]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .map(Number)
    .filter((entry) => Number.isFinite(entry) && entry > 0)
    .slice(0, 8)
}
