// A small shop checkout with a planted bug, recorded for the site's Replay screenshot and agent terminal.
// Run: bun packages/store/demo-checkout/server.ts  (http://localhost:4318)
// The bug: the page posts `card`, the API wants `card_token`, so Pay returns 500 and the page only logs it.
import page from './index.html' with { type: 'text' };

const json = (body: unknown, status = 200) => Response.json(body, { status });
const cart = {
  items: [
    { id: 'ethiopia-guji', name: 'Ethiopia Guji, 250 g', qty: 1, price: 16.5 },
    { id: 'house-espresso', name: 'House espresso, 1 kg', qty: 1, price: 22.0 },
  ],
  shipping: 0,
  currency: 'EUR',
};

const server = Bun.serve({
  port: Number(process.env.PORT ?? 4318),
  async fetch(req) {
    const { pathname } = new URL(req.url);
    if (pathname === '/' || pathname === '/checkout')
      return new Response(page, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    if (pathname === '/api/cart') return json(cart);
    if (pathname === '/api/pay' && req.method === 'POST') {
      const body = (await req.json()) as Record<string, unknown>;
      await Bun.sleep(260);
      if (!body.card_token) return json({ error: 'validation_failed', message: 'Missing field: card_token' }, 500);
      return json({ ok: true, order: 'A-1042' }, 201);
    }
    return json({ error: 'not_found' }, 404);
  },
});
console.log(`Checkout demo on http://localhost:${server.port}`);
