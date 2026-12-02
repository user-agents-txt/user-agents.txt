# Contributing to user-agents.txt

Thanks for helping! Most contributions are one line.

## Add a bot

1. Pick the right file in [`sources/`](sources):

   | File | For |
   |---|---|
   | `search-engines.txt` | Crawlers for traditional web search |
   | `seo-tools.txt` | Backlink indexes, site audits, rank trackers |
   | `monitoring.txt` | Uptime, performance and synthetic monitoring |
   | `social-previews.txt` | Link preview fetchers for chat and social apps |
   | `feed-readers.txt` | RSS and Atom readers |
   | `archivers.txt` | Web archivers |
   | `http-clients.txt` | HTTP libraries, scraping tools, headless browsers |

   **AI bots** belong in [AI Bots DB](https://github.com/ai-bots-db/ai-bots-db) instead; they flow into `lists/ai-bots.txt` automatically.

2. Add one line: the pattern, then a comment with the name and operator.

   ```
   ExampleBot             # ExampleBot · Example Inc.
   ```

   - The pattern is a **case-insensitive substring** of the User-Agent, at least 3 characters.
   - Use the shortest text that identifies the bot without matching normal browsers.
   - Prefer the bot's own documented name. Mention the source in your pull request.

3. Run:

   ```sh
   npm install
   npm run build   # regenerates lists/ and src/data.js, and checks for duplicates
   npm test        # also checks that common browsers are never matched
   ```

4. Commit your source line **and** the generated files, then open a pull request.

## Rules

- One pattern per line, no duplicates across lists (the build fails on duplicates).
- Never add a pattern that matches regular browsers; the tests check Chrome, Safari, Firefox, Edge and mobile browsers.
- Keep names neutral: describe what a bot is, not whether it's good or bad.
