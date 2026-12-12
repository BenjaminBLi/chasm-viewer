import { toInt } from './text.js';

/**
 * Rules for the quest json: grouping, sorting and progress. Kept out of the
 * page so the detail components can reuse them.
 */

/** Severity labels, lowest first; the json stores the index plus one. */
export const SEVERITIES = ['Trivial', 'Minor', 'Moderate', 'Serious', 'Severe', 'Critical'];

/**
 * Every planet runs the same number of stages, so entries without an explicit
 * `max_stage` fall back to this.
 */
export const DEFAULT_MAX_STAGE = 5;

/** @param {Record<string, any>} item */
export function factionOf(item) {
	return String(item.faction ?? 'Unaligned');
}

/** @param {unknown} severity */
export function severityLabel(severity) {
	const index = Math.floor(Number(severity)) - 1;
	return SEVERITIES[index] ?? 'Unknown';
}

/**
 * `assigned_to` is optional free text naming whoever has taken the quest,
 * usually a table like "Friday group". Empty or missing means unclaimed.
 * @param {Record<string, any>} item
 */
export function assignedTo(item) {
	const raw = String(item.assigned_to ?? '').trim();
	return raw || null;
}

/**
 * Normalize a quest's stage progress. `tiles` is one entry per stage for the
 * bar; a `max` of 0 means the entry has no stages and the bar is hidden.
 * @param {Record<string, any>} item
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
 * Sort a copy of the quest list for the chosen order.
 * @param {Array<Record<string, any>>} list
 * @param {string} key
 */
export function sortQuests(list, key) {
	/** @param {number} dir */
	const bySeverity = (dir) => (/** @type {any} */ a, /** @type {any} */ b) =>
		dir * (toInt(a.severity, 0) - toInt(b.severity, 0));
	if (key === 'sev-asc') return [...list].sort(bySeverity(1));
	if (key === 'planet')
		return [...list].sort((a, b) =>
			String(a.planet ?? '').localeCompare(String(b.planet ?? ''))
		);
	return [...list].sort(bySeverity(-1));
}
