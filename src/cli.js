#!/usr/bin/env node
import { CATEGORIES, LABELS, allBots, lists, match } from './index.js';

const HELP = `user-agents.txt: plain-text lists of bot user-agents

Usage:
  user-agents-txt                     Print every pattern (all bots)
  user-agents-txt <category> [...]    Print one or more lists
  user-agents-txt check "<user-agent>" Show which list a user-agent matches
  user-agents-txt --list              Show the available categories

Categories: ${CATEGORIES.join(', ')}

Examples:
  npx -p user-agents.txt user-agents-txt ai-bots seo-tools > block.txt
  npx -p user-agents.txt user-agents-txt check "Mozilla/5.0 (compatible; Googlebot/2.1)"
`;

const args = process.argv.slice(2);

if (args[0] === '--help' || args[0] === '-h') {
  process.stdout.write(HELP);
} else if (args[0] === '--list') {
  for (const c of CATEGORIES) console.log(`${c.padEnd(16)} ${String(lists[c].length).padStart(4)}  ${LABELS[c]}`);
} else if (args[0] === 'check') {
  const m = match(args.slice(1).join(' '));
  if (!m) {
    console.log('No match: not a known bot.');
    process.exit(1);
  }
  console.log(`${m.category}: matched "${m.pattern}"`);
} else if (args.length === 0) {
  process.stdout.write(allBots.join('\n') + '\n');
} else {
  const unknown = args.filter((a) => !CATEGORIES.includes(a));
  if (unknown.length) {
    process.stderr.write(`Unknown category: ${unknown.join(', ')}\n\n${HELP}`);
    process.exit(2);
  }
  process.stdout.write(args.flatMap((c) => lists[c]).join('\n') + '\n');
}
