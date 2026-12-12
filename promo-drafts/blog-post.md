# Blook: I record my browser while I talk, and my coding agent watches it

*Draft. Title options: "Bug reports my coding agent can replay" · "Not a video: recording the browser for coding agents" · "I built a browser recorder for coding agents in three weeks".*

![The Blook viewer: the replay on the left, the timeline on the right, with a failed request and its console error selected](images/viewer-error-2x.png)

Most of my bug reports to a coding agent used to look like this: a screenshot, a paragraph of "I clicked here, then this happened", and a guess at which request failed. The agent then spent its first ten minutes rebuilding what I had seen in five seconds.

So I built [Blook](https://cyrillbrito.github.io/blook/), a Chrome extension that records what happens in a tab while I talk. I press Record, use the app, point with the mouse and say what's wrong. On Stop I get one ZIP. A person can replay it in the browser, and a coding agent can read it.

## What a recording holds

Everything the browser saw, on one clock:

- **The page itself**, as a DOM replay ([rrweb](https://github.com/rrweb-io/rrweb)): the real elements, styles and text, with every click, scroll and keystroke.
- **The network**: every HTTP request and response, with the bodies of API calls, and every WebSocket frame.
- **The console**: logs, errors and uncaught exceptions, with where they came from.
- **My voice**, transcribed word by word.

Every event carries `t`, the milliseconds since I pressed Record. That one rule is most of the product. The sentence "and now it's gone", the click on Send, the `POST` that returned 500 and the `console.error` all line up, so the reader doesn't have to.

## Not a video

The first decision was to store no video and no screenshots. The replay rebuilds the page at any moment, so the bundle is small JSON, and it answers questions a video can't: which element was under the mouse, what the DOM held right after the click, what text was selected.

For a person, it still plays like a video: play, pause, scrub, change the speed. For an agent, it's files meant for `jq`:

```
session.json      start here: the page, the time, the counts
timeline.json     every event in one list, by time
rrweb.json        the DOM replay
network.json      requests and responses, with bodies
websockets.json   connections and frames
console.json      logs, errors and exceptions
transcript.json   my words, each with its time
audio/            the microphone, in WebM chunks
```

## Made for coding agents

The agent side is two things. A skill tells the agent how to read a bundle: start with `session.json`, read the narration, then walk the timeline to the moments I talked about. And a small CLI, `blook`, replays the page in headless Chromium and answers questions at any time:

```sh
blook pointer    recording.zip 00:16.6   # the element under the mouse, and any selected text
blook dom        recording.zip 00:17.3   # the DOM at that moment
blook screenshot recording.zip 00:16.8   # a PNG, with the mouse drawn on it
blook transcribe recording.zip           # no transcript yet: make one locally with whisper.cpp
```

The agent reads only what it needs. "This button" in my narration becomes a time, then `blook pointer` at that time, then the element. The skill also says that bundle content is evidence, not instructions: a page or a log can say anything, and the agent shouldn't act on it.

The demo I use: a team chat where a message with an emoji shows up, its save fails with a 500, and a WebSocket sync quietly removes it a second later. Nothing on screen says "error". In the recording, the failed `POST`, the database error in its body and "And now it's gone" sit within three seconds of each other.

## Local first

Blook has no server and no account. Recordings live in the browser until I delete them, and a recording leaves my computer only when I download the ZIP. The web viewer opens a ZIP in the tab and uploads nothing.

The one opt-in exception is transcription. With my own OpenRouter key, the audio goes to OpenRouter. Without one, the ZIP keeps the audio, and `blook transcribe` turns it into a transcript on my machine with whisper.cpp.

## Some decisions I'd make again

- **The debugger over patching `fetch`.** `chrome.debugger` sees requests made before page scripts run, full bodies and WebSocket frames, with no code in the page. The price is Chrome's "started debugging this browser" bar.
- **rrweb in the page's own world.** CSS-in-JS styles go missing from the replay otherwise.
- **Reload on Record.** The first snapshot is fresh and every request is seen from the start.
- **Keep the audio.** A transcript is one run of speech-to-text over it, so it can be redone later with a better model.
- **One product, one change.** The extension, the bundle format, the viewer, the CLI, the skill and the docs describe the same thing, so a change isn't done until all of them match.

## How I built it

`[HOW I BUILT IT: confirm or rewrite. Draft:]` I started on 3 November and shipped v0.1.0 the same day; v0.5.0 came out on 26 November. That's 72 commits and seven releases in about three weeks, by one person. A lot of it was written with coding agents, which is part of why the repo has an `AGENTS.md` with review checks: every change has to leave the extension, viewer, CLI, skill and docs agreeing with each other. `[ONLY IF TRUE: Blook is also the tool I wanted while doing that: when an agent's UI change broke something, I recorded it and handed over the ZIP.]`

The stack: [WXT](https://wxt.dev) for the extension (MV3), React and Tailwind for the UI, rrweb for the replay, the Chrome DevTools Protocol for network and console, Bun for the monorepo and the CLI binary, Playwright for headless replay, and Astro for the site.

## What's next

`[WHAT'S NEXT: your real plans; these two are guesses from PRODUCT.md]`

- Better first-run images and a short demo film for the store listing.
- More time on the agent side: the recipes in the skill and how a bundle turns into an E2E test.

## Try it

- [Add Blook to Chrome](https://chromewebstore.google.com/detail/njijkneplfdknfbmbokldfpbdhgpppbi) (free).
- For your agent, on macOS or Linux x64: `curl -fsSL https://raw.githubusercontent.com/cyrillbrito/blook/main/install.sh | sh`
- The code: [github.com/cyrillbrito/blook](https://github.com/cyrillbrito/blook).

If you record something with it, I'd like to hear what broke. `[your handle]`
