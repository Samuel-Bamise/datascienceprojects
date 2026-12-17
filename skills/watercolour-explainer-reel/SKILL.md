---
name: watercolour-explainer-reel
description: Make a ~2-minute vertical Instagram Reel / TikTok / Short explainer in a hand-painted watercolour style, built in code with the Lemo-Opuscar library, using a proven hook formula — bold opening claim, a teased question answered at the end, a mid-video quiz with a silent 3-2-1 countdown, a hushed thesis line, and a comment call-to-action — with a consistent British female voice-over, original score, synced sound effects and burned-in captions. Use this whenever the user asks for a reel, short, TikTok or explainer video on any "why/how" topic (why keyboards are QWERTY, how time zones work, why the sky is blue…), says "like the UTC / time-zone video" or "like the typewriter / QWERTY video", asks for a watercolour reel, or wants an engaging, interactive short video with hooks, quizzes and a CTA — even if they don't say "watercolour" or name this skill.
---

# Watercolour explainer Reel

This skill packages how two successful Reels were made — *What Time Is It There?* (time zones / UTC) and *Why Is Your Keyboard QWERTY?* (typewriters). It gives you the story formula, the defaults the user expects, a starter kit of code, and the hard-won fixes, so the next film goes straight to the creative work.

It sits on top of the **Lemo-Opuscar** film library (its `lemo-opuscar` skill, Watercolor Brush style). Read the library's `AGENTS.md`, `DIRECTOR.md` (especially deliverables, the no-brands rule and the maps rule) and `styles/watercolor/STYLE.md` once per session; this skill tells you what to keep consistent across the series.

## House defaults (keep them unless the user says otherwise)

The user publishes these as a series, so consistency matters more than novelty in these settings:

| Setting | Value |
|---|---|
| Format | 1080×1920 vertical, 30 fps, 120–125 s |
| Voice | Kokoro `bf_emma`, speed 1.05, `en-gb` — the same female voice in every film |
| Captions | burned in, Cormorant italic, bottom band (y ≈ 1430–1500); plus `subtitles_en.srt` |
| Music | original score, 100 bpm, kalimba / nylon guitar / flute / clarinet / strings / glockenspiel / woodblock pulse |
| Mix | voice 8 dB over music, music ducked 40 % under voice, master −14 LUFS, peak ≤ −1 dBTP |
| Look | warm paper `#f2e8d5`, near-black ink, vermilion accent `#c8442a` reserved for stamps, rings, countdowns and answers |
| Type | Cormorant Garamond (statements, captions), Caveat (hand notes), IBM Plex Mono (labels, stamps); Playfair digits for lining numbers |
| Safe area | content between y 230 and 1350, 60 px side margins; chapter tab top-left, progress line at y 92 |

Don't stop for a storyboard approval: the user wants the finished film. Make reasonable calls, state them in the final message.

## The story formula

The formula is why these films did well: every 3–5 seconds something new happens, and two open loops (the tease and the quiz) keep people watching. Read `references/story-formula.md` for the full beat map with timings and wording patterns. The spine:

1. **0–3 s — claim about the viewer's own world** ("Your keyboard is over 150 years old."), shown as a big painted number.
2. **~3 s — pattern interrupt** that reframes it ("And it was never designed for your fingers.").
3. **~6 s — the tease**: a puzzle answered only at the end, drawn as a card with blank slots ("Guess it before the end").
4. **Chapters** with a numbered tab (`01 · the machine`), each opening with a page turn; one signature visual moment in chapter 1 (keys flying into place, zones painting in one by one).
5. **~45 % — QUICK QUIZ** stamp, question, a silent 3-2-1 countdown (music cut, ticks only), then the reveal with a bright chord.
6. **Honesty beats**: myths and disputed claims are labelled ("That's the popular story", "studies disagree", a LEGEND stamp). This protects credibility, and the user's audience notices.
7. **~80 % — the hush**: music stops for ~1 s, then the thesis line in big serif ("Not the perfect design. Just the one that won first.").
8. **Payoff**: the tease returns, a second silent countdown, the answer animates in.
9. **CTA**: ask the viewer to do something with their *own* thing ("Look down. What are the first 6 letters on your keyboard?") and comment, with option chips to lower the effort of replying.

Before writing code, write `TREATMENT.md`: three candidate structures, the one you chose and why, logline, look, a shot list/beat sheet table (t, beat, picture, sound) and the sound plan. Write `FACTS.md` with every claim and its source as you research — facts drive the script, not the other way round.

## Workflow

`LIB=/root/lemo-opuscar` (or wherever the library lives); always pass `--size 1080x1920` to the render tools.

1. **Project folder**: copy `assets/starter/` into a new folder named after the topic (e.g. `qwerty/`). It holds engine.js, helpers.js, fonts (with lining digits), paper, index.html, a scaffold main.js, timeline.js, mix.py, build.sh, asr_check.py and the TTS templates.
2. **Script** in `tts/lines.json` (spoken text) and `tts/captions.json` (on-screen text). ~25–28 lines, ~95 s of speech. Write numbers as words in the spoken text and digits in captions; put the expected transcript in `asr`.
3. **Voice**: `$LIB/.venv/bin/python $LIB/core/tts/tts.py tts/lines.json voices` → `voices/vNN.wav` + `dur.json`.
4. **Check the voice** with speech recognition and fix every mismatch before animating (respell, spell out letters). See "Voice check" below.
5. **Timeline** (`timeline.js`): put each line's start time, lay scene times `T` around the voice, add sound events. One source of truth: the page, `events.mjs` and `mix.py` all read from it.
6. **Scenes** in `main.js`: one draw function per chapter, each a pure function of `t`. Reuse the scaffold helpers (`pageTurn`, `drawChapter`, `bigNum`, `stamp`, `countdown`, `arrowDown`, `drawTease`, `drawCaptions`, `render`). `references/example-qwerty-main.js` is a complete worked film to borrow patterns from (painted keys, a mechanism, flying objects, a phone, a padlock).
7. **Stills review**: `node core/render/still.mjs <proj> t1 t2 … --size 1080x1920 --out <dir>` at ~30 times, then a contact sheet (`.venv/bin/python core/render/sheet.py out.jpg imgs… --cols 5 --w 380` — `--w` is per tile). Look for overlaps, edge clipping, empty screens, leftover layers. Iterate until clean.
8. **Readability**: `node core/render/readcheck.mjs <proj> --size 1080x1920 | grep ^BAD` must be empty. Fix by starting text earlier or holding it longer; mark `pass: true` only on text that repeats what the voice is saying at that moment.
9. **Render + mix + master**: `events.mjs`, then `video.mjs --fps 30 --workers 6` (≈4 min for 2 min of film; run it in the background and do the mix meanwhile), `mix.py`, then `LEMO_COLOR=bt709 sh core/render/mux.sh video.mp4 mix.wav FILM.mp4 30 1` (needs ffmpeg 7+).
10. **Final checks** (below), `poster.jpg` from the hook frame, `subtitles_en.srt` via `core/render/srt.py` (feed it the CAP list as `[{t0,t1,text}]`), `CREDITS`, `build.sh`.
11. **Deliver**: commit and push the project folder, send the mp4 and poster with the file tool, and report the structure, checks and any fact framing decisions in plain language.

## Final checks

Run all of them; report the numbers to the user.

- Loudness: `ffmpeg -i FILM.mp4 -af ebur128=peak=true -f null -` → I = −14 LUFS, peak ≤ −1.
- No black frames: `blackdetect=d=0.3` → 0.
- Silences are quiet but not dead: mean volume in the hush and countdowns ≈ −30 to −40 dB. Below −50 dB sounds like a glitch — keep a room-tone bed under the whole film.
- Low band (`lowpass=f=120,volumedetect`) ≈ −30 dB, like the earlier films.
- Speech recognition on a few windows of the final mix (lines with busy music/foley under them).
- Contact sheet of frames from the final mp4.
- Sign-off grep: no brand names, model names or personal details in the files.

## Voice check

Kokoro mispronounces names and letter strings; catching it early saves a re-render. `asr_check.py` uses Whisper base.en through sherpa-onnx (works offline once set up): `pip install sherpa-onnx soundfile numpy` in a venv, download `sherpa-onnx-whisper-base.en.tar.bz2` from the k2-fsa/sherpa-onnx GitHub releases (asr-models), then `python -I asr_check.py <model_dir> tts/lines.json voices`. Fixes that worked: "Dvorak" → "Duh-vorak"; "QWERTZ" → "Q W E R T Z"; "UTC" → "U T C". The caption keeps the real spelling.

## Pitfalls (each one cost a re-render once)

Read `references/lessons.md` before writing scenes. The worst offenders:

- `washPoly` must multiply the current `globalAlpha` (the starter's helpers.js does); the old version reset alpha to 1 and made faded layers reappear.
- Old-style figures make "11" read as "II": use the bundled Playfair digit faces.
- Fonts lack some glyphs: use "–" not "−", "~" not "≈", draw arrows as strokes.
- Rows of 10 keys or similar wide objects: keep total width ≤ 960 px (key size ≤ 80 px at 1.1 pitch).
- Opaque cards need a solid fill under the wash, or what's behind shows through.
- Countdown digits: `3 - min(2, floor(p*3))`, so "4" never flashes.
- Woodblock sample variants are only 'a', 'b', 'c'.
- No brands (§12): "five big typewriter makers", not company names. Maps (§13): show China whole, coastlines only on world maps.
