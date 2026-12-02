import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATEGORIES, allBots, category, isAIBot, isBot, lists, match, toRegExp } from '../src/index.js';

const REAL = [
  ['Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'search-engines'],
  ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0.1938.76 Safari/537.36', 'search-engines'],
  ['Mozilla/5.0 (compatible; YandexBot/3.0; +http://yandex.com/bots)', 'search-engines'],
  ['Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)', 'seo-tools'],
  ['Mozilla/5.0 (compatible; SemrushBot/7~bl; +http://www.semrush.com/bot.html)', 'seo-tools'],
  ['Mozilla/5.0 (compatible; UptimeRobot/2.0; http://www.uptimerobot.com/)', 'monitoring'],
  ['facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)', 'social-previews'],
  ['Twitterbot/1.0', 'social-previews'],
  ['Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)', 'social-previews'],
  ['Feedly/1.0 (+http://www.feedly.com/fetcher.html; 5 subscribers)', 'feed-readers'],
  ['Mozilla/5.0 (compatible; archive.org_bot +http://archive.org/details/archive.org_bot)', 'archivers'],
  ['curl/8.4.0', 'http-clients'],
  ['python-requests/2.31.0', 'http-clients'],
  ['Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/120.0.0.0 Safari/537.36', 'http-clients'],
  ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.4; +https://openai.com/gptbot', 'ai-bots'],
  ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)', 'ai-bots'],
  ['Mozilla/5.0 (compatible; SemrushBot-SWA/0.1; +http://www.semrush.com/bot.html)', 'ai-bots'],
];

const BROWSERS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:132.0) Gecko/20100101 Firefox/132.0',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0',
];

test('every category has a non-empty list', () => {
  for (const c of CATEGORIES) assert.ok(lists[c].length > 0, c);
  assert.equal(allBots.length, CATEGORIES.reduce((n, c) => n + lists[c].length, 0));
});

test('real bot user-agents land in the right category', () => {
  for (const [ua, expected] of REAL) assert.equal(category(ua), expected, ua);
});

test('normal browsers are never flagged', () => {
  for (const ua of BROWSERS) assert.equal(match(ua), null, ua);
});

test('every pattern matches itself and resolves to its own category', () => {
  for (const c of CATEGORIES) {
    for (const p of lists[c]) {
      const m = match(`Mozilla/5.0 (compatible; ${p}/1.0)`);
      assert.equal(m?.pattern, p, `${p} was matched by ${m?.pattern}`);
      assert.equal(m?.category, c);
    }
  }
});

test('isBot, isAIBot and category filters', () => {
  assert.equal(isBot('curl/8.0'), true);
  assert.equal(isBot('curl/8.0', ['ai-bots']), false);
  assert.equal(isAIBot('GPTBot/1.4'), true);
  assert.equal(isAIBot('Googlebot/2.1'), false);
  assert.equal(isBot(''), false);
  assert.equal(isBot(undefined), false);
});

test('toRegExp matches the same bots and no browsers', () => {
  const re = toRegExp();
  for (const [ua] of REAL) assert.match(ua, re);
  for (const ua of BROWSERS) assert.doesNotMatch(ua, re);
  const ai = toRegExp(['ai-bots']);
  assert.match('GPTBot/1.4', ai);
  assert.doesNotMatch('Googlebot/2.1', ai);
});

test('published list files equal the package data', () => {
  for (const c of CATEGORIES) {
    const file = readFileSync(new URL(`../lists/${c}.txt`, import.meta.url), 'utf8').trimEnd().split('\n');
    assert.deepEqual(file, lists[c]);
  }
  const all = readFileSync(new URL('../lists/all-bots.txt', import.meta.url), 'utf8').trimEnd().split('\n');
  assert.deepEqual(all, [...allBots]);
});

test('JSON files match the text lists', () => {
  const read = (f) => JSON.parse(readFileSync(new URL(`../lists/${f}`, import.meta.url), 'utf8'));
  for (const c of CATEGORIES) assert.deepEqual(read(`${c}.json`), lists[c], `${c}.json`);
  assert.deepEqual(read('all-bots.json'), [...allBots]);
  assert.deepEqual(read('index.json'), lists);
  const detailed = read('bots.json');
  assert.equal(detailed.length, allBots.length);
  for (const r of detailed) {
    assert.ok(lists[r.category].includes(r.pattern), `${r.pattern} not in ${r.category}`);
    assert.ok(typeof r.name === 'string' && r.name.length > 0, `${r.pattern} has no name`);
    assert.equal(category(`x ${r.pattern} y`), r.category, r.pattern);
  }
  assert.deepEqual(detailed.find((r) => r.pattern === 'Googlebot'), {
    pattern: 'Googlebot', name: 'Googlebot', operator: 'Google', category: 'search-engines',
  });
});

test('list files are clean: no comments, blanks or duplicates', () => {
  const seen = new Set();
  for (const p of allBots) {
    assert.ok(!p.startsWith('#') && p.trim() === p && p.length >= 3, p);
    assert.ok(!seen.has(p.toLowerCase()), `duplicate ${p}`);
    seen.add(p.toLowerCase());
  }
});
