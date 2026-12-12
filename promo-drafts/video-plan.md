# Video plan: "Record your browser while you talk" (75 s)

A screen-recording demo for X and LinkedIn: 16:9 at 1920×1080 (crop a 1:1 or 4:5 version for the LinkedIn feed). It shows the real product on the demo chat, ending with a coding agent finding the bug from the ZIP. Your voice is the narration; burn in captions, since most people watch muted.

The story is the one the screenshots use (`packages/store/demo-app`): a message with an emoji shows up, its save fails with a 500, and a WebSocket sync quietly removes it. Nothing on screen says "error".

## Script and shot list

| # | Time | On screen | Voice-over (yours) | Caption |
| --- | --- | --- | --- | --- |
| 1 | 0:00–0:05 | Title card on the canvas colour (#eef1f5): the Blook icon, "Record your browser while you talk." | "This is Blook." | Record your browser while you talk. |
| 2 | 0:05–0:12 | Chrome on the demo chat (`localhost:4317`). Click the Blook icon: the popup. Press **Start recording**. The tab reloads, the pill appears; drag it onto the sidebar. | "I press Record, and use my app while I talk." | Press Record. Talk. |
| 3 | 0:12–0:27 | Type "Tested the new export on staging, works for me.", Send; Anna's reply comes in. Type "Ship it 🚀", Send. It shows up… then disappears. Point at the empty spot with the mouse. | Live, as you record: "A normal message works… now one with an emoji… it shows up… and now it's gone. No error." | (the live words as subtitles) |
| 4 | 0:27–0:31 | Press **Stop** on the pill, then **Open**. | "Stop, and it's one ZIP." | One ZIP. Nothing uploaded. |
| 5 | 0:31–0:45 | The Replay page. Press Space to play from ~0:13; the transcript row highlights as the words play. Click the red `POST … → 500` row, then the `console.error` row: the detail shows "Incorrect string value…". Zoom in on the rows from 0:16.6 to 0:19.4 (click, 500, error, "it's gone"). | "The page, the network, the console and what I said, on one clock. Here's the click, the 500, the error, and me saying it's gone." | Everything on one clock. |
| 6 | 0:45–0:49 | Quick cut: the ZIP unzipped in Finder or `ls`: `session.json`, `timeline.json`, `network.json`, `console.json`, `transcript.json`, `rrweb.json`, `audio/`. | "No video inside. Plain JSON, and the page is rebuilt." | Not a video. The real page. |
| 7 | 0:49–1:05 | A terminal with your coding agent. Prompt: "Check my latest blook recording and tell me why my message disappeared." Speed up the agent's work 4×; show it running `blook info` and `blook pointer … 00:16.632` (the Send button) and reading the 500's body. Hold on its answer: the emoji fails to save (a 4-byte UTF-8 character in a non-utf8mb4 column), and the sync removes the optimistic message. | "And my coding agent reads the same ZIP." | Made for coding agents. |
| 8 | 1:05–1:15 | End card: icon, "Blook", "Free on the Chrome Web Store · open source · no account", the site URL `cyrillbrito.github.io/blook`, your name or handle. | "Blook. Free, open source, and it stays on your computer." | cyrillbrito.github.io/blook |

## Recording setup

1. Build and load the extension from this branch or install it from the store; pin it. Use a clean Chrome profile at 1920×1080 or 1440×900, 100% zoom, no other extensions or bookmarks bar.
2. Restart the demo app for a clean channel: `bun packages/store/demo-app/server.ts`.
3. Narration: either your own mic (more personal, and shows transcription working; needs an OpenRouter key in Settings, or run `blook transcribe` on the ZIP before shot 5 and open the ZIP with **Open bundle…**), or the `say` narration from `capture/capture.ts`.
4. Record shots 2 to 5 in one take with QuickTime or Screen Studio (auto-zoom on clicks helps in shots 5 and 7). Chrome's "started debugging this browser" bar will show; leave it, it's honest, or crop it.
5. Shot 7: run your real agent with the `blook` skill installed (`blook skill install`) against the ZIP from the take. Use its real answer; don't script one. If it takes several tries, show the one you got, sped up.
6. Captions: use the caption column above, plus the live words in shot 3. Keep them in Instrument Sans, slate on white, as the site does.

## Edit notes

- Calm, no stock music swells. If music, low and plain.
- One thing at a time: a short caption alone, then the shot.
- Vermilion only for the recording dot and the Record button; amber for "now" in the viewer, as in the product.
- Don't claim what `packages/videos/MESSAGING.md` rules out: no "fixes bugs automatically", "100% reproducible", sizes in MB or time saved.
- Thumbnail: frame from shot 5 with the error row selected, or `images/viewer-error-2x.png` with the title over the canvas.

## Cut-downs

- **30 s (X autoplay):** shots 2, 3, 5 and 8 only, no agent.
- **15 s GIF for the README or a reply:** shot 3's emoji message vanishing, then shot 5's three lined-up rows.

## Alternatively: HyperFrames

`packages/videos` already builds films in HTML with HyperFrames, but `store-intro` still shows the old side panel (removed in v0.4.0). A social cut could reuse its scenes with the v0.5.0 screenshots from `capture/capture.ts`. That's more polished and less personal than a screen recording; the screen recording is the better fit for showing yourself as a builder.
