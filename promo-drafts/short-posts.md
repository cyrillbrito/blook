# Short posts

Drafts for X and LinkedIn. Links: site `https://cyrillbrito.github.io/blook/`, store `https://chromewebstore.google.com/detail/njijkneplfdknfbmbokldfpbdhgpppbi`, repo `https://github.com/cyrillbrito/blook`. On X, put the link in a reply rather than the first post if you care about reach.

## X 1: the launch post

> I built Blook: press Record in Chrome, use your app and talk. On Stop you get one ZIP with the page replay, every request and WebSocket frame, the console, and your words, all on one clock.
>
> A person replays it in the browser. A coding agent reads it with jq and a small CLI.
>
> Free, open source, nothing uploaded.

Attach: `images/viewer-error-2x.png`, or the video from `video-plan.md`.

## X 2: the decision

> The best decision in Blook was storing no video.
>
> The replay rebuilds the real page at any moment, so an agent can ask "what was under the mouse at 16.6 s?" and get a tag, its text and a CSS path, not a guess from pixels.
>
> `blook pointer recording.zip 00:16.632` → `button "Send"`, `form#form > div.box > button`

Attach: a terminal screenshot of `blook pointer images/sample-recording.zip 00:16.632` (the Send click), next to the viewer.

## X 3: the bug in the demo

> My demo bug: a chat message with an emoji appears, then quietly disappears a second later. No error on screen.
>
> In the recording, three things sit within 3 seconds: the POST that returned 500 ("Incorrect string value"), the console.error, and me saying "and now it's gone".
>
> That's the whole report.

Attach: `images/viewer-error-2x.png`.

## X thread: how it works (5 posts)

1. > I wanted to hand my coding agent a bug the way I'd show a colleague: use the app, point at it, say what's wrong. So I built Blook, a Chrome extension that records exactly that. 🧵
2. > What a recording holds: the DOM (rrweb), every HTTP request with API bodies, WebSocket frames, console logs and errors, and your voice transcribed word by word. Every event has `t`, ms since Record.
3. > No video, no screenshots. One ZIP of JSON files meant for jq: session.json, timeline.json, network.json, console.json, transcript.json, rrweb.json. The replay rebuilds the page at any time.
4. > For agents: a skill that says how to read a bundle, and a `blook` CLI that replays the page headless and answers "what was under the mouse", "what was the DOM", or gives a screenshot, at any moment.
5. > Local first: no account, no upload. Transcription is opt-in with your own OpenRouter key, or later on your machine with whisper.cpp. Free on the Chrome Web Store, code on GitHub: [link]

Attach to 1: the video. To 3: a screenshot of the unzipped folder or the site's "One ZIP of plain JSON" section. To 4: a terminal with `blook pointer`.

## LinkedIn 1: the project

> Over the last few weeks I built Blook, a Chrome extension for bug reports that a coding agent can actually use.
>
> You press Record, use your web app and talk: walk a flow, point with the mouse, say what's wrong. When you stop, you get one ZIP with:
>
> • a replay of the real page (not a video)
> • every HTTP request and WebSocket message, with the API bodies
> • the console logs and errors
> • your narration, transcribed word by word
>
> Everything sits on one clock, so the sentence, the click and the failed request line up.
>
> A teammate opens the ZIP in the browser. A coding agent reads it with a skill and a small CLI that replays the page and says what was under the mouse at any moment.
>
> It's free, open source and local first: no account, nothing uploaded.
>
> [site link]

Attach: the video, or `images/viewer-error-2x.png`.

## LinkedIn 2: the builder angle

> Blook went from first commit to v0.5.0 in 23 days: 72 commits, 7 releases, a Chrome extension, a web viewer, a CLI binary for macOS and Linux, and an agent skill, all published.
>
> Two things made that pace possible:
>
> 1. One rule the whole product follows: every event is milliseconds since Record. The extension, the viewer, the CLI and the skill all lean on it.
> 2. `[HOW I BUILT IT: e.g. working with coding agents, and a repo file that tells them a change isn't done until the extension, viewer, CLI, skill and docs agree. Confirm or rewrite.]`
>
> `[ONLY IF TRUE: And the tool paid for itself while I built it: when a UI change broke something, I recorded it and handed the ZIP to the agent.]`
>
> [repo link]

Attach: `images/recording-with-pill.png` or the video.
