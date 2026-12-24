# Sabi Language Lab — free edition

Learn **Japanese, Korean, Bisaya (Cebuano) and Spanish** with guided dialogues, vocabulary, lessons and media. The hosted study features work in the browser without API keys, subscriptions or paid model calls.

## Get started

[Open Sabi Language Lab](https://siballin.github.io/sabi-language-lab/) or run locally with Node.js 22 or later.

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
- **Daily:** Dated packs of conversations, vocabulary, informal language, grammar and cultural notes. Save expressions directly to your deck and rehearse the dialogues. The starter pack is bundled; opened packs remain available offline while the browser retains its cache.

## Real-world examples

From Watch, or the Find in videos button on expressions, search the public timestamp index and every timed YouTube transcript you imported. Add a permitted SRT/VTT/plain text transcript with a YouTube URL. Matches across up to three adjacent cues retain the source timestamps. Practice clip opens a separate looping excerpt in Watch without replacing the full transcript; bookmark useful examples. YouGlish links support Japanese, Korean and Spanish; Cebuano uses the local library and YouTube search. A search result is not a verified timestamp unless a timed source provides it. No scraping, video downloads, paid service or automatic upload of your private transcripts.

`examples/index.json` is a version 1 public index. Each entry requires `lang` (ja, ko, ceb, es), `yid` (11-character YouTube ID), `title`, `creator`, `kind` (transcript or chapter), `source` (HTTPS evidence page), `x` (short target phrase), `m` (English meaning), `s` (verified start seconds), `e` (verified end seconds or null), and `verified` (ISO date). Validation lives in `examples-core.js`. A chapter is a creator-published marker, not a verified utterance. If the end is unavailable, the app labels an approximate 8-second preview. Publish only short phrase metadata, not third-party transcripts, include source attribution, and preserve prior entries. Video playback needs internet and videos may restrict embedding.

## Optional unlimited local AI tutor

Install [Ollama](https://ollama.com/download), ensure the `ollama` command is on PATH, and install a local model. For a powerful GPU, Qwen3 14B is a reasonable starting point; use an existing installed model or a smaller Qwen3 8B model if memory is limited.

```sh
ollama pull qwen3:14b
npm run local
```

Open http://127.0.0.1:8080/#local and select an installed model. Type an opening reply or click Start / send for the tutor to introduce the topic. The tutor can respond freely, translate its own replies, and suggest corrections, with no per-message API charge. Model downloads require internet and disk space; inference uses your hardware. Model outputs are suggestions, not verified language instruction. Cebuano quality in particular can vary.

The launcher starts an isolated Ollama endpoint on loopback port 11435 with cloud features disabled, and a local Node server on port 8080. It never exposes Ollama publicly, enables cross-origin access, automatically downloads models, or calls a hosted LLM. Close the terminal to stop it. If those ports are busy, stop your existing Sabi local session first. The separate Ollama desktop service on its normal port may continue running. If Sabi is already open on GitHub Pages, use Settings to export/import a backup to transfer cards between origins. The local server retrieves new public daily packs from GitHub Pages when connected; no learner data is included in those requests.

## Daily pack publishing

`daily/index.json` lists dates as ISO YYYY-MM-DD strings, newest or oldest first. Each date corresponds to a `daily/YYYY-MM-DD.json` file matching the bundled starter pack and checked by `daily-schema.js`. Publish the complete pack and updated index together in a single commit; preserve old dates. Every pack contains exactly three conversations (2–6 steps each), ten vocabulary entries, five slang/colloquial expressions, three grammar exercises and two cultural notes per language. Only public learning content belongs in these files. See the starter pack for the exact field names.

## Free learning and limitations

The hosted guided tutor uses prepared dialogue scripts and dictionary entries. It does not generate unrestricted conversations, translate arbitrary unfamiliar dialogue or certify grammar/pronunciation accuracy. It compares responses with model answers and lets you accept natural alternatives by self-rating. In Watch, known phrases display local dictionary meanings; translated or previously saved lines can be turned into clip lessons. For unfamiliar lines, enter a translation from a trusted source. Existing saved explanations, cards and practice history are preserved.

Browser voice playback normally uses installed voices. When a native Cebuano voice is missing, Sabi can synthesize it locally with Meta MMS-TTS. Speech input may use your browser's own recognition service. Neither requires a Sabi API key. YouTube playback and online speech services may require an internet connection. Local recordings, stored lessons and text practice work offline after the app is cached.

### Free browser-generated Cebuano pronunciation

Select Bisaya and press Hear (or Play audio). The first explicit request downloads the 114 MB voice model and the ONNX Runtime Web speech engine; allow time and use Wi-Fi. Settings also includes a voice test. After download, the model, runtime and up to 40 recent synthesized phrases are cached on that device if storage permits. Slow and normal speed use the model's duration control. No learner text is sent to a remote speech service. Browser storage may be evicted, particularly on mobile; a newer browser with WebAssembly SIMD is needed, and poor-memory devices may fail to load the model. Original clip audio remains available in Watch. Synthetic pronunciations are not guaranteed to be native-quality.

Model attribution: [Meta MMS-TTS Cebuano](https://huggingface.co/facebook/mms-tts-ceb), [Will Wade's ONNX conversion](https://huggingface.co/willwade/mms-tts-multilingual-models-onnx) ([pinned model revision](https://huggingface.co/willwade/mms-tts-multilingual-models-onnx/tree/fe0b5bb7bfd39e5d1d1218876c458bfb06706e3d/ceb)), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) for noncommercial use. The original model is from Pratap et al., *Scaling Speech Technology to 1,000+ Languages* (2023). Runtime: [ONNX Runtime Web](https://onnxruntime.ai/), MIT license.

## Your data

Sabi keeps study data in IndexedDB, with a local storage fallback. It migrates the previous deck and clips from the same browser origin without deleting them. Settings removes the old stored API credential on upgrade. Export and import backups to move progress to another device. Backups contain transcripts, chats, vocabulary and review history but exclude credentials, local videos and microphone recordings. The recording archive stays on your device. Avoid editing in multiple tabs at once.

## Optional personal sync

The app requires no server other than static hosting. If you run the included Node server on your own computer, set a private `SABI_TOKEN` and enter it in Settings to enable manual backup sync. The server listens on loopback (127.0.0.1) and defaults to port 8080. Backups live in `.sabi/progress.json`; set `SABI_DATA` to customize that location. Anyone with the token can access this personal backup. Remote access requires a secure private connection. GitHub Pages serves the static frontend and does not run sync routes.

## Testing

Run `npm test` for unit tests. To run browser tests, install Playwright with `npm install --no-save --package-lock=false playwright`, have Chrome installed, then run `npm run test:browser`. Browser tests use isolated profiles and simulated microphone recordings. They check desktop/mobile, migration, guided practice, backups, and offline behavior, with no paid requests.
