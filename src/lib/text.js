/**
 * Small text and number helpers shared by every page. They live here so search,
 * counting and JSON coercion behave the same everywhere while the json files
 * stay plain enough for non-technical editors.
 */

/**
 * Lowercase, trimmed form of any value, used for all search matching.
 * @param {unknown} value
 */
export function normalize(value) {
	return String(value ?? '').trim().toLowerCase();
}

/**
 * True when any of the named `fields` on `item` contains the search text. A
 * blank query matches everything, so callers never special-case an empty box.
 * @param {Record<string, any>} item
 * @param {string[]} fields
 * @param {string} query
 */
export function matchesQuery(item, fields, query) {
	const q = normalize(query);
	if (!q) return true;
	return fields.some((field) => normalize(item[field]).includes(q));
}

/**
 * "1 quest" / "3 quests", so counts read naturally without inline ternaries.
 * @param {number} count
 * @param {string} singular
 * @param {string} [plural]
 */
export function plural(count, singular, plural = `${singular}s`) {
	return `${count} ${count === 1 ? singular : plural}`;
}

/**
 * Coerce hand-edited json input to a whole number. Values can be missing,
 * blank or a string, so fall back when the result is not finite.
 * @param {unknown} value
 * @param {number} [fallback]
 */
export function toInt(value, fallback = 0) {
	const n = Math.floor(Number(value));
	return Number.isFinite(n) ? n : fallback;
}
