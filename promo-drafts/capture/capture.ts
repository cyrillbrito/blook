// Re-makes the product screenshots from a real recording of the demo chat (packages/store/demo-app).
// It records with the built extension in Chrome for Testing, plays a `say` narration as the mic, transcribes
// with the CLI (whisper.cpp), then screenshots the site's /viewer, the popup, the Recordings and Replay pages.
//
// Needs: macOS (`say`), `bun run build` at the root, whisper-cli (`brew install whisper-cpp`), Chrome for Testing
// (CHROME=<path to its binary>), and two servers: `bun packages/store/demo-app/server.ts` (fresh, for a clean
// channel) and `bun --cwd packages/site run preview --port 4392`.
// Run from the repo root: bun promo-drafts/capture/capture.ts   Output: /tmp/blook-capture/
import { $ } from 'bun';
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '../..');
const CLI = join(ROOT, 'packages/cli');
const EXT = join(ROOT, 'packages/extension/.output/chrome-mv3');
const OUT = '/tmp/blook-capture';
const CHROME = process.env.CHROME;
const VIEWER = process.env.VIEWER ?? 'http://localhost:4392/blook/viewer/';
const APP = 'http://localhost:4317/';
if (!CHROME) throw new Error('Set CHROME to the Chrome for Testing binary (branded Chrome no longer loads unpacked extensions).');

// playwright-core is a dependency of the CLI, not of this folder.
const { chromium } = (await import(Bun.resolveSync('playwright-core', CLI))) as typeof import('playwright-core');

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'zip'), { recursive: true });

// 1. The narration: `say` lines at fixed seconds, 48 kHz mono 16-bit, padded with silence. Words whisper's
// base.en model gets right; "plain text" came out as "plane text".
const RATE = 48000;
const LINES: [number, string][] = [
  [1.5, "I'm on the launch channel. Let me post a quick update."],
  [9.5, 'A normal message works, and the reply comes in live.'],
  [13.5, 'Now one with an emoji.'],
  [17.0, 'It shows up.'],
  [19.0, "And now it's gone. No error, the message just disappeared."],
];
const pcm = new Int16Array(RATE * 60);
for (const [i, [at, text]] of LINES.entries()) {
  const f = join(OUT, `line-${i}.wav`);
  await $`say -v Samantha -r 175 -o ${f} --data-format=LEI16@${RATE} ${text}`;
  const buf = new Uint8Array(await Bun.file(f).arrayBuffer());
  const dv = new DataView(buf.buffer);
  for (let p = 12; p < buf.length; p += 8 + dv.getUint32(p + 4, true) + (dv.getUint32(p + 4, true) % 2)) {
    if (String.fromCharCode(...buf.slice(p, p + 4)) !== 'data') continue;
    const line = new Int16Array(buf.buffer.slice(p + 8, p + 8 + dv.getUint32(p + 4, true)));
    pcm.set(line.subarray(0, pcm.length - Math.round(at * RATE)), Math.round(at * RATE));
    break;
  }
}
const header = new DataView(new ArrayBuffer(44));
const tag = (o: number, s: string) => [...s].forEach((c, i) => header.setUint8(o + i, c.charCodeAt(0)));
tag(0, 'RIFF');
header.setUint32(4, 36 + pcm.byteLength, true);
tag(8, 'WAVE');
tag(12, 'fmt ');
header.setUint32(16, 16, true);
header.setUint16(20, 1, true);
header.setUint16(22, 1, true);
header.setUint32(24, RATE, true);
header.setUint32(28, RATE * 2, true);
header.setUint16(32, 2, true);
header.setUint16(34, 16, true);
tag(36, 'data');
header.setUint32(40, pcm.byteLength, true);
const wav = join(OUT, 'narration.wav');
await Bun.write(wav, new Blob([header.buffer, pcm.buffer]));

const launch = (profile: string, opts: Record<string, unknown> = {}, args: string[] = []) =>
  chromium.launchPersistentContext(join(OUT, profile), {
    executablePath: CHROME,
    headless: false,
    ...opts,
    args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, ...args],
  });

// 2. Record the story: a plain message saves, a message with an emoji fails (500 and console.error),
// shows up anyway, and the WebSocket sync removes it.
{
  const ctx = await launch('profile', { viewport: { width: 1280, height: 800 } }, [
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    `--use-file-for-fake-audio-capture=${wav}%noloop`,
  ]);
  const sw = ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent('serviceworker'));
  const extId = new URL(sw.url()).host;
  const app = ctx.pages()[0] ?? (await ctx.newPage());
  await app.goto(APP);
  const ext = await ctx.newPage();
  await ext.goto(`chrome-extension://${extId}/recordings.html`);
  const send = (msg: object) => ext.evaluate((m) => chrome.runtime.sendMessage(m), msg);
  const tabId = await ext.evaluate(async (url) => (await chrome.tabs.query({ url: `${url}*` }))[0]?.id, APP);
  // Park the pill over the sidebar, as a user would drag it, so it doesn't cover the message box.
  await send({ type: 'pill/moved', position: { x: 24, y: 730 } });
  await app.bringToFront();

  const t0 = Date.now();
  await send({ type: 'session/start', tabId });
  const at = async (s: number) => app.waitForTimeout(Math.max(0, t0 + s * 1000 - Date.now()));
  const clickAt = async (selector: string, dx?: number) => {
    const b = (await app.locator(selector).boundingBox())!;
    const [x, y] = [b.x + (dx ?? b.width / 2), b.y + b.height / 2];
    await app.mouse.move(x, y, { steps: 15 });
    await app.mouse.click(x, y);
  };
  await app.waitForSelector('#input', { timeout: 15000 });
  await at(3);
  await app.mouse.move(600, 400, { steps: 20 });
  await at(5);
  await clickAt('#input', 80);
  await app.keyboard.type('Tested the new export on staging, works for me.', { delay: 35 });
  await at(8.5);
  await clickAt('form button');
  await app.screenshot({ path: join(OUT, 'app-recording.png') });
  await at(14);
  await clickAt('#input', 80);
  await app.keyboard.type('Ship it 🚀', { delay: 60 });
  await at(16.5);
  await clickAt('form button');
  await at(19.5);
  await app.mouse.move(480, 455, { steps: 25 });
  await at(24);
  await send({ type: 'session/stop' });
  await app.waitForTimeout(1500);
  const [session] = (await send({ type: 'sessions/list' })) as { id: string }[];
  const cdp = await ctx.newCDPSession(ext);
  await cdp.send('Browser.setDownloadBehavior' as any, { behavior: 'allow', downloadPath: join(OUT, 'zip') });
  await send({ type: 'session/export', sessionId: session!.id });
  await ext.waitForTimeout(3000);
  await ctx.close();
  renameSync(join(OUT, 'zip', readdirSync(join(OUT, 'zip'))[0]!), join(OUT, `blook-${session!.id}.zip`));
}
const zip = join(
  OUT,
  readdirSync(OUT).find((f) => f.endsWith('.zip'))!,
);

// 3. Transcribe locally, as a user without an OpenRouter key would.
await $`bun src/cli.ts transcribe ${zip} --method whisper`.cwd(CLI).quiet();
console.log((await $`unzip -p ${zip} '*/transcript.json'`.json()).segments.map((s: { text: string }) => s.text));

// 4. Screenshots. The selected row is the console error, so the replay shows the message that is about to vanish.
const pickError = async (page: import('playwright-core').Page) => {
  await page.locator('input[type=file]').first().setInputFiles(zip);
  await page.waitForTimeout(2500);
  await page.getByText('console.error: Message not saved').first().click();
  await page.mouse.move(page.viewportSize()!.width - 10, 10);
  await page.waitForTimeout(800);
};
{
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(VIEWER);
  await pickError(page);
  await page.screenshot({ path: join(OUT, 'screenshot-1-timeline.png') });
  await browser.close();
}
{
  const ctx = await launch('profile', { viewport: { width: 1100, height: 600 } });
  const sw = ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent('serviceworker'));
  const extId = new URL(sw.url()).host;
  const page = ctx.pages()[0] ?? (await ctx.newPage());
  await page.goto(`chrome-extension://${extId}/recordings.html`);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: join(OUT, 'recordings-page.png') });
  await page.setViewportSize({ width: 1200, height: 750 });
  await page.goto(`chrome-extension://${extId}/replay.html`);
  await pickError(page);
  await page.screenshot({ path: join(OUT, 'replay.png') });
  await ctx.close();
}
{
  // The popup at 2x in a fresh profile. Opened as a page it would see its own tab, so point it at the demo tab.
  const ctx = await launch('profile-popup', { viewport: { width: 320, height: 300 }, deviceScaleFactor: 2 });
  const sw = ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent('serviceworker'));
  const extId = new URL(sw.url()).host;
  await (ctx.pages()[0] ?? (await ctx.newPage())).goto(APP);
  const popup = await ctx.newPage();
  await popup.addInitScript((url) => {
    const query = chrome.tabs.query.bind(chrome.tabs);
    (chrome.tabs as any).query = (info: chrome.tabs.QueryInfo) => (info?.active ? query({ url: `${url}*` }) : query(info));
  }, APP);
  await popup.goto(`chrome-extension://${extId}/popup.html`);
  await popup.waitForTimeout(1200);
  const box = (await popup.locator('main').boundingBox())!;
  await popup.screenshot({ path: join(OUT, 'screenshot-4-popup.png'), clip: { x: 0, y: 0, width: 320, height: Math.ceil(box.height) } });
  await ctx.close();
}
console.log(`Done: ${OUT}`);
