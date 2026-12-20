# Sabi Language Lab — free edition

Learn **Japanese, Korean, Bisaya (Cebuano) and Spanish** with guided dialogues, vocabulary, lessons and media. All study features work in the browser without API keys, subscriptions or paid model calls.

## Get started

Visit the GitHub Pages site or run locally with Node.js 22 or later.

```sh
npm start
```

Open http://127.0.0.1:8080/. No install or build step is required to run Sabi.

- **Today:** A personalized daily practice plan.
- **Learn:** 36 foundational lessons and a short placement check.
- **Watch:** Open a YouTube clip or local video. Paste a transcript or load SRT/VTT subtitles. Loop timed lines, hide the transcript, record yourself and practice dictation. To include your own English translation, separate the phrase and meaning with `||` (for example, `0:01 Hola || Hello`).
- **Explore:** Search the built-in vocabulary, dialogues and your saved expressions. Choose a topic to build a collection locally.
- **Practice:** Eight exercise formats, separate spaced-repetition schedules for six skills, and weakness-based review.
- **Tutor:** Prepared roleplays, saved-phrase rehearsal, dictionary lookup, speech practice and model-answer comparison. After each reply, rate your first attempt to update your learning history. Custom scenarios rehearse saved expressions.
- **Progress:** Review practice history, mistakes, activity, recordings and challenges.

## Free learning and limitations

The free tutor uses prepared dialogue scripts and dictionary entries. It does not generate unrestricted conversations, translate arbitrary unfamiliar dialogue or certify grammar/pronunciation accuracy. It compares responses with model answers and lets you accept natural alternatives by self-rating. In Watch, known phrases display local dictionary meanings; translated or previously saved lines can be turned into clip lessons. For unfamiliar lines, enter a translation from a trusted source. Existing saved explanations, cards and practice history are preserved.

Browser voice playback depends on installed voices, and speech input may use your browser's own recognition service. Neither requires a Sabi API key. YouTube playback and online speech services may require an internet connection. Local recordings, stored lessons and text practice work offline after the app is cached.

## Your data

Sabi keeps study data in IndexedDB, with a local storage fallback. It migrates the previous deck and clips from the same browser origin without deleting them. Settings removes the old stored API credential on upgrade. Export and import backups to move progress to another device. Backups contain transcripts, chats, vocabulary and review history but exclude credentials, local videos and microphone recordings. The recording archive stays on your device. Avoid editing in multiple tabs at once.

## Optional personal sync

The app requires no server other than static hosting. If you run the included Node server on your own computer, set a private `SABI_TOKEN` and enter it in Settings to enable manual backup sync. The server listens on loopback (127.0.0.1) and defaults to port 8080. Backups live in `.sabi/progress.json`; set `SABI_DATA` to customize that location. Anyone with the token can access this personal backup. Remote access requires a secure private connection. GitHub Pages serves the static frontend and does not run sync routes.

## Testing

Run `npm test` for unit tests. To run browser tests, install Playwright with `npm install --no-save --package-lock=false playwright`, have Chrome installed, then run `npm run test:browser`. Browser tests use isolated profiles and simulated microphone recordings. They check desktop/mobile, migration, guided practice, backups, and offline behavior, with no paid requests.
