# Lessons from the first two films

## Picture
- **Alpha leaks.** Any helper that sets `ctx.globalAlpha = x` (instead of `*=`) makes faded-out layers reappear later in the frame. The starter's `washPoly` saves and multiplies; do the same in any new helper. Symptom: a previous scene's padlock / lever / label visible in the next scene.
- **Layers that should be gone.** Every element needs both a fade-in and a fade-out window; check stills just after each scene change.
- **Lining digits.** Cormorant's old-style figures turn "11" into "II". `fonts.css` layers Playfair Display digits (unicode-range, size-adjust 86 %) — keep it.
- **Glyph coverage.** Font subsets lack "−", "≈", "↓". "→" works in Caveat and Plex Mono.
- **Widths.** 10 keys at kw 88 overflowed the frame. Keep wide rows ≤ 960 px. Phone-screen keyboards: kw ≈ 38 in a 500 px phone.
- **Cards over busy art** need a solid fill first, then the wash.
- **Captions** sit at y ≈ 1454 (2 lines) / 1482 (1 line); keep art bottoms ≤ ~1400 when a caption is on.
- **Empty screens.** A big label alone on the sheet for 4 s feels dead — add an object (e.g. the typewriter under "PATENT · 1868").
- **Hand-note wipe.** `hand()` reveals left-to-right; text looks clipped mid-wipe in stills — that's fine.
- **Countdown "4" flash:** use `3 - Math.min(2, Math.floor(p * 3))`.
- **Clock/time readouts:** round total minutes before splitting into h:mm, or 10:59.99 shows "11:00" a frame early / "10:60".
- **Maps** (time-zone film): Natural Earth China-view admin-0; simplify closed rings in two halves (a single Douglas–Peucker pass can empty them); zone bands at 15z ± 7.5°.

## Readcheck
- Typical BADs: a label that appears late and leaves at a page turn. Fix by starting earlier (the voice usually allows 0.3–0.5 s) or by extending the fade-out past the page turn.
- `pass: true` only for text that mirrors the voice line on screen at that moment (the caption carries it), and for ticking readouts.

## Voice
- Respell for Kokoro, keep the real spelling in captions; set `asr` so the check compares the right words.
- Speech recognition prints "neighbouring/neighboring", digits vs words: treat spelling-only differences as fine.

## Audio
- `mix.py` needs `T`/`TQ` scene times copied from timeline.js — keep them in sync after retiming.
- One `bed_room` for the whole film; gaps in the bed make the hush −65 dB (sounds broken). Target ≈ −35 dB in silences.
- Woodblock variants: 'a', 'b', 'c' only (KeyError otherwise).
- Run `sampler.py --need mix.py` once to fetch instrument libraries.
- `mux.sh` needs ffmpeg 7+ (a static ffmpeg on PATH if the system has 6.x).

## Process
- Render video in the background (≈ 160–230 s) while mixing.
- `still.mjs` is fast (~80 ms/frame): use 25–30 stills per review pass, 2–3 passes.
- Commit only the project folder; `.gitignore` excludes `out/`, `stills/`, `vendor/raw/`.
