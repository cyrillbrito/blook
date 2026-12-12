// A small shop checkout with a planted bug, recorded for the site's Replay screenshot and agent terminal.
// Run: bun packages/store/demo-checkout/server.ts  (port 4318). capture.ts opens it as http://shop.example.com/checkout,
// mapped to this port in Chrome, so the recording shows a public-looking address. No payment details anywhere.
// The bug: the page posts `delivery`, the API wants `shipping_method`, so Pay returns 500 and the page only logs it.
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
      if (!body.shipping_method) return json({ error: 'validation_failed', message: 'Missing field: shipping_method' }, 500);
      return json({ ok: true, order: 'A-1042' }, 201);
    }
    return json({ error: 'not_found' }, 404);
  },
});
console.log(`Checkout demo on port ${server.port}`);
