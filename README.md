# Sabi language lab

Learn **Japanese, Korean and Bisaya (Cebuano)** by watching real stuff: anime, K-pop variety shows, Bisaya vlogs and films.

- **Watch:** paste a YouTube link and the video plays right in the page. Paste its transcript (on YouTube: *More › Show transcript*, copy, paste). Click any line to jump to it, loop it, slow it to 0.75× and shadow it, or hide subtitles to listen first. Local video files with `.srt` / `.vtt` subtitles work too.
- **Break it down:** Claude explains a line word by word: natural vs literal meaning, grammar, slang, and how rude or polite it is.
- **Slang:** a starter deck for each language, plus Claude writes more on any topic (flirting, roasting friends, Gen Z, variety-show games...).
- **Review:** spaced-repetition flashcards from saved lines and slang.
- **Tutor:** chat or act out scenes (a ramen shop, a variety-show penalty, haggling in a Cebu market) with corrections.

## Put it online with GitHub Pages

1. In this repo on GitHub, open **Settings › Pages**.
2. Under *Build and deployment*, set **Source** to *Deploy from a branch*, branch **main**, folder **/ (root)**, and save.
3. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

No build step: it's plain HTML, CSS and JavaScript.

## Claude features need your own API key

The breakdowns, slang generator and tutor call the Claude API from your browser.

1. Get a key at [console.anthropic.com](https://console.anthropic.com/settings/keys) (API usage is billed separately from a Claude.ai subscription).
2. Open the site, click **Settings**, paste the key.

The key is stored only in your browser's local storage and sent only to Anthropic. **Never commit it to this repo.** Anyone who uses your copy of the site on their own browser needs their own key. Pick Sonnet or Haiku in Settings if you want it cheaper.

## Your data

Your deck and clips are saved in the browser you use. Use **Settings › Export backup** to save a file, and **Import backup** to move them to another device or browser.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. (Open it through a server, not by double-clicking the file, or the YouTube player won't load.)

## Notes

- Most big Filipino teleseryes are in Tagalog. For Bisaya, look for Cebu regional TV, Bisaya vlogs and comedy, Bisaya films, and Bisrock music.
- The starter phrases were written by AI. Double-check anything that sounds off with a native speaker.
