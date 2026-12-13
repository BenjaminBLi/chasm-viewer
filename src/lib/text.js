/**
 * Small text and number utilities shared across all pages. These helpers keep
 * search matching, pluralization, and JSON coercion consistent while the data
 * JSON files stay plain enough for non-technical users to edit.
 */

/**
 * Normalize any value for search matching: lowercase, trim whitespace. Used by
 * `matchesQuery()` across all filter inputs so queries work consistently.
 * @param {unknown} value - Any input value (string, number, object)
 * @returns {string} Lowercase, trimmed string
 */
export function normalize(value) {
	return String(value ?? '').trim().toLowerCase();
}

/**
 * Check if any of the given `fields` on an item contains the search query text.
 * A blank query matches everything, so callers never need to special-case an
 * empty search box (just show "No results found" instead). The function returns
 * true when at least one field's normalized value includes the normalized query string.
 * @param {Record<string, any>} item - Quest or mod object with `fields` defined
 * @param {string[]} fields - Field names to search (e.g., ["planet", "title"])
 * @param {string} query - Search text (empty string matches all)
 * @returns {boolean} True if any field contains the query text
 */
export function matchesQuery(item, fields, query) {
	const q = normalize(query);
	if (!q) return true;
	return fields.some((field) => normalize(item[field]).includes(q));
}

/**
 * Format a count with natural language pluralization. "1 quest" not "1 quests".
 * The function automatically handles singular/plural forms without inline conditionals.
 * @param {number} count - Number to format
 * @param {string} singular - Singular form (e.g., "quest")
 * @param {string} [plural] - Plural form (e.g., "quests", default appends 's')
 * @returns {string} Formatted string (e.g., "2 quests", "0 items")
 */
export function plural(count, singular, plural = `${singular}s`) {
	return `${count} ${count === 1 ? singular : plural}`;
}

/**
 * Coerce a hand-edited JSON value to a whole number. Values can be missing,
 * blank strings, or non-numeric strings, so this function safely falls back
 * when the result is not finite (NaN). Used for stage and progress values.
 * @param {unknown} value - Value to coerce (string, number, undefined)
 * @param {number} [fallback] - Default value if coercion fails (default: 0)
 * @returns {number} Integer result or fallback value
 */
export function toInt(value, fallback = 0) {
	const n = Math.floor(Number(value));
	return Number.isFinite(n) ? n : fallback;
}
