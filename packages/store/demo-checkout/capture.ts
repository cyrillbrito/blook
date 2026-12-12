// Re-makes the site's Replay screenshot (packages/site/src/assets/replay-checkout.png) and the ZIP behind its agent
// terminal: records this checkout demo with the built extension and a `say` narration as the mic, transcribes it with
// the CLI (whisper.cpp), and screenshots the site's /viewer on the console error, at 2x. Same approach as
// promo-drafts/capture/capture.ts.
//
// Needs: macOS (`say`), `bun run build` at the root, whisper-cli, Chrome for Testing (CHROME=<path to its binary>),
// and two servers: `bun packages/store/demo-checkout/server.ts` and the site (`bun --cwd packages/site run preview
// --port 4392`, or VIEWER=<viewer URL>). Run from the repo root: bun packages/store/demo-checkout/capture.ts
// Output: /tmp/blook-capture-checkout/
import { $ } from 'bun';
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '../../..');
const CLI = join(ROOT, 'packages/cli');
const EXT = join(ROOT, 'packages/extension/.output/chrome-mv3');
const OUT = '/tmp/blook-capture-checkout';
const CHROME = process.env.CHROME;
const VIEWER = process.env.VIEWER ?? 'http://localhost:4392/blook/viewer/';
// The demo runs on port 4318; Chrome maps shop.example.com to it, so the recording shows a public-looking address.
const APP = 'http://shop.example.com/checkout';
if (!CHROME) throw new Error('Set CHROME to the Chrome for Testing binary (branded Chrome no longer loads unpacked extensions).');

// playwright-core is a dependency of the CLI, not of this folder.
const { chromium } = (await import(Bun.resolveSync('playwright-core', CLI))) as typeof import('playwright-core');

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'zip'), { recursive: true });

// 1. The narration: `say` lines at fixed seconds, 48 kHz mono 16-bit, padded with silence. Words whisper's
// base.en model gets right; "plain text" came out as "plane text".
const RATE = 48000;
const LINES: [number, string][] = [
  [1.5, "I'm on the checkout page with two bags of coffee."],
  [5.5, 'Now I type my email and pick a delivery.'],
  [12.5, 'I click Pay, and nothing happens.'],
  [16.5, 'No error message. The button just comes back.'],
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
    args: [
      `--disable-extensions-except=${EXT}`,
      `--load-extension=${EXT}`,
      '--host-resolver-rules=MAP shop.example.com:80 127.0.0.1:4318',
      ...args,
    ],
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
  await send({ type: 'pill/moved', position: { x: 980, y: 720 } });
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
  await app.waitForSelector('#email', { timeout: 15000 });
  await at(3);
  await app.mouse.move(500, 300, { steps: 20 });
  await at(5);
  await clickAt('#email', 60);
  await app.keyboard.type('sam@example.com', { delay: 60 });
  await at(9);
  await app.locator('#delivery').selectOption('express');
  await app.waitForTimeout(800);
  await app.locator('#delivery').selectOption('standard');
  await at(13.5);
  await clickAt('#paybtn');
  await at(16);
  await app.mouse.move(520, 560, { steps: 20 });
  await at(21);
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

// 4. The viewer on the console error.
{
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
  await page.goto(VIEWER);
  await page.locator('input[type=file]').first().setInputFiles(zip);
  await page.waitForTimeout(2500);
  await page.getByText('console.error: Payment failed').first().click();
  await page.mouse.move(1270, 10);
  await page.waitForTimeout(800);
  // A dev server's toolbar, if VIEWER points at one.
  await page.evaluate(() => document.querySelector('astro-dev-toolbar')?.remove());
  await page.screenshot({ path: join(OUT, 'viewer-checkout.png') });
  await browser.close();
}
console.log(`Done: ${OUT}`);
