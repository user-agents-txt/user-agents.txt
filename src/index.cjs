// CommonJS build of user-agents.txt, for require(). Same API as src/index.js.
'use strict';

const { CATEGORIES: CATEGORY_INFO, LISTS } = require('./data.cjs');

const CATEGORIES = CATEGORY_INFO.map((c) => c.id);
const LABELS = Object.fromEntries(CATEGORY_INFO.map((c) => [c.id, c.label]));
const lists = LISTS;
const allBots = CATEGORIES.flatMap((c) => LISTS[c]);

const index = CATEGORIES.flatMap((category) => LISTS[category].map((pattern) => ({ pattern, category, needle: pattern.toLowerCase() })))
  .sort((a, b) => b.needle.length - a.needle.length);

function match(userAgent) {
  if (!userAgent) return null;
  const ua = String(userAgent).toLowerCase();
  const hit = index.find((e) => ua.includes(e.needle));
  return hit ? { pattern: hit.pattern, category: hit.category } : null;
}

function isBot(userAgent, categories) {
  const m = match(userAgent);
  return m !== null && (!categories || categories.includes(m.category));
}

function category(userAgent) {
  const m = match(userAgent);
  return m ? m.category : null;
}

function isAIBot(userAgent) {
  return category(userAgent) === 'ai-bots';
}

function toRegExp(categories = CATEGORIES) {
  const patterns = categories.flatMap((c) => LISTS[c] || []);
  const escaped = patterns.sort((a, b) => b.length - a.length).map((p) => p.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'));
  return new RegExp(`(${escaped.join('|')})`, 'i');
}

module.exports = { CATEGORIES, LABELS, lists, allBots, match, isBot, category, isAIBot, toRegExp };
