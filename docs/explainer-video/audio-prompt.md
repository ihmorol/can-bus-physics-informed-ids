# Audio prompt (paste into your text-to-speech tool)

Use this as the style or voice instruction, then paste one scene block from `script.md` at a time. Save each result as `S01.mp3`, `S02.mp3`, … (wav or m4a also work) in `docs/explainer-video/audio/`.

## Voice instruction

```text
Read the following text as the narrator of a calm, clear university explainer video about car cybersecurity research.
Voice: one warm, confident, mid-pitch narrator; neutral international English accent; friendly teacher, not a salesperson.
Pace: steady, about 140 words per minute. Do not rush the numbers.
Pauses: a short pause after every sentence, and a longer pause (about half a second) between paragraphs.
Numbers: read decimals digit by digit ("zero point seven five four", "five hundred eleven point nine seven").
Letters joined by hyphens are spelled out letter by letter ("E-C-U" = E, C, U; "D-3" = "D three"; "R-1" = "R one").
"X-CAN-IDS" is said "ex can I D S". "CAN" is said like the word "can". "CAN-ival" is "can-ival".
"P-I-W-A-D" is spelled out. "CADD" is said "cad". "SAID" is said like the word "said".
"R squared" is said "R squared". "Dörfler" is said "DURF-ler". "Pasqualetti" is said "pas-kwa-LET-ee".
No music, no sound effects, no added words, no intro or outro. Read only the text given.
```

## Tool notes

- **Google AI Studio (Gemini speech generation)**: paste the voice instruction above the scene text in the prompt box; pick one voice and keep it for every scene (for example *Charon* or *Kore*).
- **ElevenLabs**: choose one narration voice, stability about 50%, similarity about 75%, style 0; paste only the scene text (the instruction is for you, not the box).
- **Any other tool**: keep the same voice and settings for all 16 scenes so the film sounds like one take.

## After you have the files

```powershell
cd docs\explainer-video; node render.mjs video
```

The film stretches each scene to the length of its audio file, so the subtitles and animations follow your narration.
