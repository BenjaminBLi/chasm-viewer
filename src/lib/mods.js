/**
 * Rules for the mods json: reading bonuses, grading rarity, grouping and the
 * card sort order. Kept out of the page so the rules stay in one place and the
 * page only handles filters and markup.
 */

/**
 * Friendly names for the known keys in a `bonuses` object. Anything else is
 * humanized from its camelCase key so new stats render without a code change.
 * @type {Record<string, string>}
 */
const STAT_LABELS = {
	ac: 'AC',
	saves: 'Saves',
	attack: 'Attack',
	damage: 'Damage',
	spellAttack: 'Spell Attack',
	spellDamage: 'Spell Damage'
};

/**
 * MMO-style rarity ladder, lowest grade first. The index into this array is
 * the grade, so a new tier is just another entry plus its colour in the css.
 */
export const RARITIES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];

/** Bonuses totalling this much sit at the bottom of the ladder. */
const BASE_TOTAL = 6;
/** Every this many points above the base is one grade up. */
const TOTAL_PER_GRADE = 2;
/** Carrying a bonus effect is worth a grade on its own. */
const EFFECT_GRADE_BONUS = 1;

/**
 * Broad gear groups, in the order they should appear. Anything unrecognised
 * falls to the end under 'Other'.
 */
const GROUP_ORDER = ['Weapon', 'Armor', 'Focus', 'Accessory', 'Other'];

/**
 * Flatten an item's `bonuses` into label/value pairs for display. Values are
 * signed, since every bonus reads as a modifier (e.g. "AC +3").
 * @param {Record<string, any>} item
 */
export function statsOf(item) {
	const bonuses = item.bonuses;
	if (!bonuses || typeof bonuses !== 'object') return [];
	return Object.entries(bonuses)
		.filter(([, value]) => Number(value) !== 0 && value !== null && value !== '')
		.map(([key, value]) => {
			const label =
				STAT_LABELS[key] ??
				key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());
			const n = Number(value);
			return { key, label, value: Number.isFinite(n) ? `${n > 0 ? '+' : ''}${n}` : String(value) };
		});
}

/**
 * Sum of every numeric bonus on an item, the raw input to its grade.
 * @param {Record<string, any>} item
 */
export function statTotal(item) {
	const bonuses = item.bonuses;
	if (!bonuses || typeof bonuses !== 'object') return 0;
	return Object.values(bonuses).reduce((sum, value) => sum + (Number(value) || 0), 0);
}

/**
 * Grade an item from its stat total, where a bonus effect counts as one extra
 * grade. Clamped to the ends of the ladder.
 * @param {Record<string, any>} item
 */
export function rarityOf(item) {
	const total = statTotal(item);
	const hasEffect = String(item.effect ?? '').trim().length > 0;
	// Floor the stat-derived grade before adding the effect bump, so a weak stat
	// line can't cancel out the bump an effect is meant to guarantee.
	const fromStats = Math.max(0, Math.floor((total - BASE_TOTAL) / TOTAL_PER_GRADE));
	const index = Math.min(RARITIES.length - 1, fromStats + (hasEffect ? EFFECT_GRADE_BONUS : 0));
	return { index, name: RARITIES[index], total };
}

/**
 * Bucket an item by what it is worn or swung as, derived from its subtype so
 * the json stays free of a redundant group field.
 * @param {Record<string, any>} item
 */
export function groupOf(item) {
	if (item.type === 'Accessory') return 'Accessory';
	const subtype = String(item.subtype ?? '');
	if (/armor|armorless/i.test(subtype)) return 'Armor';
	if (/weapon/i.test(subtype)) return 'Weapon';
	if (/staff|focus/i.test(subtype)) return 'Focus';
	return 'Other';
}

/**
 * Turn raw rows into card models. Each item's grade, bonus list and group are
 * read once here, so the sort and the markup reuse them instead of repeating
 * the work for every comparison.
 * @param {Array<Record<string, any>>} items
 */
export function toCards(items) {
	return items.map((item) => ({
		...item,
		group: groupOf(item),
		rarity: rarityOf(item),
		stats: statsOf(item)
	}));
}

/**
 * Order cards as a gear locker: group, then subtype label, then rarity
 * best-first, then the bigger stat line, then the title.
 * @param {Array<Record<string, any>>} cards
 */
export function sortCards(cards) {
	return [...cards].sort((a, b) => {
		const byGroup = GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group);
		if (byGroup !== 0) return byGroup;
		const bySubtype = String(a.subtype ?? '').localeCompare(String(b.subtype ?? ''));
		if (bySubtype !== 0) return bySubtype;
		const byGrade = b.rarity.index - a.rarity.index;
		if (byGrade !== 0) return byGrade;
		const byTotal = b.rarity.total - a.rarity.total;
		if (byTotal !== 0) return byTotal;
		return String(a.title).localeCompare(String(b.title));
	});
}
