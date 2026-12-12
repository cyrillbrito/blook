# Promo drafts

Drafts for showing Blook, and the person who built it, on social media. Nothing here is posted or published. Edit freely, then decide whether this folder stays in the repo or moves out (it isn't part of the product).

| File | What it is |
| --- | --- |
| [blog-post.md](blog-post.md) | A ~1,000-word build story: the problem, what a recording holds, why no video, made for agents, how it was built, what's next |
| [short-posts.md](short-posts.md) | Three X posts, one X thread, two LinkedIn posts, each with the image or clip to attach |
| [video-plan.md](video-plan.md) | A 75-second screen-recording demo: script, shot list, recording setup and the edit |
| `images/` | Fresh v0.5.0 images from a real recording: `viewer-error-2x.png` (2560×1600, the viewer on the failed message), `recording-with-pill.png` (the page with the recording pill), and `sample-recording.zip`, the bundle they came from (git-ignored by `*.zip`; copy it out if you want to keep it) |
| [capture/capture.ts](capture/capture.ts) | The script that made every new screenshot on the site, in the README and here. It records the demo chat with the built extension and a `say` narration, transcribes it with whisper.cpp, and screenshots the viewer, popup, Recordings and Replay pages. Header comment says how to run it |

## Voice

Same voice as the repo: plain, short, first person, no hype. The posts show the work (what it does, a decision, a number from the git log) and let the builder show through that, instead of announcing it. No invented users, stars, testimonials or time saved; `packages/videos/MESSAGING.md` lists what not to claim, and these drafts follow it.

## Facts used (all from the repo, checked on 12 Dec 2026)

- First commit and v0.1.0: 3 Nov 2026. v0.5.0: 26 Nov 2026. 72 commits, 7 GitHub releases (v0.1.1 to v0.5.0), about 9,500 lines of TypeScript outside tests.
- Parts: a Chrome extension (WXT, React, Tailwind), a viewer that runs in the extension and on the website, a `blook` CLI binary (Bun, Playwright) for macOS and Linux x64, and an agent skill.
- On the Chrome Web Store; free and open source; no account, no upload, no telemetry.
- A recording: rrweb DOM replay, HTTP with API bodies, WebSocket frames, console, mic audio with word-level transcript, all in ms since Record, in one ZIP of JSON.
- Transcription: your own OpenRouter key, or later with `blook transcribe` locally (whisper.cpp).
- CLI: `blook info`, `pointer`, `dom`, `screenshot`, `transcribe`.

## Placeholders to fill

- `[HOW I BUILT IT]` in the blog post and LinkedIn post 2: the drafts guess that coding agents did a lot of the building (AGENTS.md, the skills in `.agents/`). Confirm, correct or cut it.
- Links: the site is `https://cyrillbrito.github.io/blook/`, the store listing and the repo are in the posts. Add your own handle or profile where marked.
