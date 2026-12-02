// The CommonJS build must behave exactly like the ES module build.
'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const cjs = require('user-agents.txt');

const SAMPLES = [
  'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)',
  'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.4; +https://openai.com/gptbot',
  'curl/8.4.0',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
];

test('require() exposes the full API', () => {
  for (const name of ['CATEGORIES', 'LABELS', 'lists', 'allBots', 'match', 'isBot', 'category', 'isAIBot', 'toRegExp']) {
    assert.ok(name in cjs, `missing ${name}`);
  }
});

test('CommonJS and ES module builds give identical results', async () => {
  const esm = await import('user-agents.txt');
  assert.deepEqual(cjs.CATEGORIES, esm.CATEGORIES);
  assert.deepEqual(cjs.lists, esm.lists);
  assert.deepEqual(cjs.allBots, esm.allBots);
  for (const ua of SAMPLES) {
    assert.deepEqual(cjs.match(ua), esm.match(ua), ua);
    assert.equal(cjs.isBot(ua), esm.isBot(ua), ua);
    assert.equal(cjs.isAIBot(ua), esm.isAIBot(ua), ua);
    assert.equal(cjs.toRegExp().test(ua), esm.toRegExp().test(ua), ua);
  }
});
