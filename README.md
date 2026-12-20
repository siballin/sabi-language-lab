# Sabi Language Lab

Learn **Japanese, Korean, Bisaya (Cebuano) and Spanish** through short lessons, shows and conversations. The browser app has no build step. A personal Node server can add authenticated backups and Claude access.

## Try it

Use Node.js 22 or later. From this directory, run `npm start` and open [Sabi on localhost](http://127.0.0.1:8080/). No npm install is needed to run the app. Opening index.html directly does not support the module imports.

1. Choose a language. Edit your daily goal, level and interests under **Settings**. For Spanish, choose general Spanish or a regional preference.
2. Start with **Learn**. The placement check recommends a lesson and sets tutor difficulty. It is a short sample of course material, not a proficiency certification.
3. In **Watch**, use the sample dialogue or open a YouTube link and paste its transcript. For a local video, select the file first and then load SRT, VTT or text subtitles. Use the arrow keys to navigate, L to loop a timed line and H to hide the transcript. Embedded or burned-in captions are controlled by the video itself.
4. Save a line or a word, edit its meaning and try **Quiz this clip**. With Claude connected, **Make a lesson with Claude** uses up to 60 lines from the selection. Review the suggested expressions, then practice them or try the suggested roleplay.
5. **Explore** contains the dictionary, starter phrases and generated collections. **Practice** offers eight exercise modes and separate schedules for reading, recall, listening, writing, speaking and use in context.
6. In **Tutor**, try a scene, request a report and save a correction. In **Progress**, review weak cards, compare recordings and exchange practice packs with a friend. Review the phrases before sharing a pack.

## Study history

The scheduler is a custom interval heuristic. Again retries after a minute. Hard, Good and Easy increase the interval by different amounts. Hints cap a rating at Hard. Dictation, gap fill and sentence building train writing. Most exercises use a learner rating so equivalent translations can count. The six skill bars show observed success rates. Delayed recall counts attempts due after an interval of at least one day.

The browser stores version 2 data in IndexedDB with a local storage fallback for study data. On the first visit at the same origin it reads the previous `sabi:v1` deck and clips without deleting them. The old shared schedule becomes the reading schedule. The other skills start independently. Use **Settings → Import backup** to merge an older JSON backup on a different origin. Matching phrases retain existing local schedules. Keep a separate export before switching browsers or clearing site storage.

Backups include all languages, chats, generated material, transcripts, bookmarks, notes and practice events. They exclude credentials, local video files and microphone recordings. Reopen a local video from the original file. Avoid editing in multiple tabs at once. Recordings are kept only in this browser's IndexedDB and can be removed from **Progress → Recording archive**.

## Optional Claude and personal sync

For the personal server, supply a long, private `SABI_TOKEN` through the environment. Set `ANTHROPIC_API_KEY` in the server environment to enable Claude. Keep both values outside source control. Restart the server and enter only the Sabi token in **Settings → Claude & server connection**. Use a single personal token per server. Anyone with the token can access the same study data and use the configured AI account.

- The server listens on 127.0.0.1. Set `PORT` to change the default port of 8080. A private HTTPS reverse proxy is needed to use this server remotely. This repository does not provision hosting or accounts.
- Manual sync writes one versioned snapshot to `.sabi/progress.json`. Use `SABI_DATA` to choose a different directory outside publicly served files. When another device has uploaded changes, merge the server copy before uploading again.
- The server limits Claude calls to 12 per minute and limits body size. Usage estimates use the standard prices recorded in `models.js`. Check your provider's billing for actual charges. Only use this as a personal service.
- The static frontend also works on GitHub Pages at the repository root. Pages does not run the Node routes. The optional direct browser key is exposed to scripts running on the page, so prefer the server for AI. New credentials stay in memory until reload. Remove any older locally saved credentials using the cleanup button in Settings.
- Claude features send selected text, relevant dialogue or transcript excerpts, and study targets to the provider. Video files and local recordings stay on this device. Browser voice input may use a remote recognition service. Regional voice preference depends on installed voices. If there is no matching language, use clip audio. Transcript matching can flag differences in wording but cannot measure pronunciation quality.
- The service worker caches local app files after a successful first visit on localhost or HTTPS. Offline lessons and reviews work without an API key. YouTube, Claude, server sync and some speech services need a connection.

## Verification

Run `npm test` for the Node tests. For the browser checks, install Playwright as a development tool with `npm install --no-save --package-lock=false playwright`, have Google Chrome installed, then run `npm run test:browser`. Set `CHROME_CHANNEL` for another compatible installed channel.

The browser tests use isolated browser profiles, scripted Claude replies and simulated microphone audio. The offline test starts a loopback server on a temporary port, verifies sync, then disables network access. These tests use no paid requests and do not touch a personal browser profile.
