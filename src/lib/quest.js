import { toInt } from './text.js';

/**
 * Configuration rules for the quest JSON schema: group quests by faction,
 * sort them by severity or planet, and calculate stage progress bars.
 * This module keeps shared logic out of pages so detail components can reuse it.
 */

/**
 * Severity labels mapped to indices. The JSON stores severity as `index + 1`,
 * where index is the position in this array (0-based).
 */
export const SEVERITIES = ['Trivial', 'Minor', 'Moderate', 'Serious', 'Severe', 'Critical'];

/**
 * Default maximum stage count for quest progression tracking. Every planet
 * runs the same number of stages in data.json, so entries without an explicit
 * `max_stage` field fall back to this default value.
 */
export const DEFAULT_MAX_STAGE = 5;

/**
 * Determine which faction a quest belongs to. If `faction` is missing or empty,
 * assigns it to "Unaligned". Used by the main quest page to group quests.
 * @param {Record<string, any>} item - Quest object with optional `faction` field
 * @returns {string} Faction name (e.g., "The Empire" or "Unaligned")
 */
export function factionOf(item) {
	return String(item.faction ?? 'Unaligned');
}

/**
 * Convert a numeric severity value to its human-readable label. The `severity`
 * parameter must be a number (integer), or an error will occur due to NaN in the cast.
 * @param {number} severity - Numeric severity index (1 = Trivial, 6 = Critical)
 * @returns {string} Severity label from the SEVERITIES array
 */
export function severityLabel(severity) {
	const index = Math.floor(Number(severity)) - 1;
	return SEVERITIES[index] ?? 'Unknown';
}

/**
 * Get the name of who is currently working on a quest. The `assigned_to` field
 * is optional free-form text (like "Friday group" or a Discord user name). Empty
 * or missing values mean the quest is unclaimed by any party.
 * @param {Record<string, any>} item - Quest object with optional `assigned_to` field
 * @returns {string | null} Assigned person/group name, or null if unclaimed
 */
export function assignedTo(item) {
	const raw = String(item.assigned_to ?? '').trim();
	return raw || null;
}

/**
 * Calculate the stage progress for a quest's visual bar. `tiles` is an array of
 * objects representing each stage, where one entry per stage means the bar has
 * exactly `max` tiles (one active tile if progress exceeds that value). A
 * `max_stage` of 0 or negative values means no progression and the bar is hidden.
 * @param {Record<string, any>} item - Quest object with `current_stage` and `max_stage` fields
 * @returns {{ current: number; max: number; complete: boolean; tiles: Array<{key: number; active: boolean}> }}
 */
export function stageOf(item) {
	const max = Math.max(0, toInt(item.max_stage, DEFAULT_MAX_STAGE));
	const current = Math.min(max, Math.max(0, toInt(item.current_stage, 0)));
	return {
		current,
		max,
		complete: max > 0 && current >= max,
		tiles: Array.from({ length: max }, (_, i) => ({ key: i + 1, active: i + 1 <= current }))
	};
}

/**
 * Create a new sorted copy of the quest list based on the provided sort key.
 * The function sorts by severity (descending = high to low) or by planet name
 * alphabetically (ascending = A to Z). The `key` parameter must match one of:
 * `'sev-desc'`, `'sev-asc'`, `'planet'`.
 * @param {Array<Record<string, any>>} list - Array of quest objects
 * @param {'sev-desc' | 'sev-asc' | 'planet'} key - Sort order: severity (desc/asc) or planet (A-Z)
 * @returns {Array<Record<string, any>>> - Sorted copy of the input list
 */
export function sortQuests(list, key) {
	/** @param {number} dir - Sort direction multiplier (-1 for desc, 1 for asc) */
	const bySeverity = (dir) => (/** @type {any} */ a, /** @type {any} */ b) =>
		dir * (toInt(a.severity, 0) - toInt(b.severity, 0));
	if (key === 'sev-asc') return [...list].sort(bySeverity(1));
	if (key === 'planet')
		return [...list].sort((a, b) =>
			String(a.planet ?? '').localeCompare(String(b.planet ?? ''))
		);
	return [...list].sort(bySeverity(-1));
}
