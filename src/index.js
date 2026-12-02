// user-agents.txt: plain-text lists of bot user-agents, with a tiny matcher.
// Works in Node.js, Deno, Bun, browsers and edge runtimes. No dependencies.
import { CATEGORIES as CATEGORY_INFO, LISTS } from './data.js';

/** Category ids, in display order. */
export const CATEGORIES = CATEGORY_INFO.map((c) => c.id);

/** Human-readable label for each category. */
export const LABELS = Object.fromEntries(CATEGORY_INFO.map((c) => [c.id, c.label]));

/** All lists: { 'ai-bots': [...], 'search-engines': [...], ... } */
export const lists = LISTS;

/** Every pattern from every list. */
export const allBots = CATEGORIES.flatMap((c) => LISTS[c]);

// Longest pattern first, so specific names win over shorter overlapping ones.
const index = CATEGORIES.flatMap((category) => LISTS[category].map((pattern) => ({ pattern, category, needle: pattern.toLowerCase() })))
  .sort((a, b) => b.needle.length - a.needle.length);

/**
 * Find the bot pattern a User-Agent matches.
 * @param {string | null | undefined} userAgent
 * @returns {{ pattern: string, category: string } | null}
 */
export function match(userAgent) {
  if (!userAgent) return null;
  const ua = String(userAgent).toLowerCase();
  const hit = index.find((e) => ua.includes(e.needle));
  return hit ? { pattern: hit.pattern, category: hit.category } : null;
}

/**
 * true when the User-Agent belongs to a known bot, crawler or HTTP client.
 * Pass categories to limit the check, e.g. isBot(ua, ['ai-bots', 'seo-tools']).
 * @param {string | null | undefined} userAgent
 * @param {string[]} [categories]
 */
export function isBot(userAgent, categories) {
  const m = match(userAgent);
  return m !== null && (!categories || categories.includes(m.category));
}

/**
 * The category of the bot behind a User-Agent, or null.
 * @param {string | null | undefined} userAgent
 */
export function category(userAgent) {
  return match(userAgent)?.category ?? null;
}

/** true when the User-Agent belongs to a known AI bot. */
export function isAIBot(userAgent) {
  return category(userAgent) === 'ai-bots';
}

/**
 * A case-insensitive regular expression matching every pattern in the given categories (default: all).
 * @param {string[]} [categories]
 */
export function toRegExp(categories = CATEGORIES) {
  const patterns = categories.flatMap((c) => LISTS[c] ?? []);
  const escaped = patterns.sort((a, b) => b.length - a.length).map((p) => p.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'));
  return new RegExp(`(${escaped.join('|')})`, 'i');
}
