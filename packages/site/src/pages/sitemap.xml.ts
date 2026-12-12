// The sitemap: the site's two pages. Linked from Base.astro's head. A project site on GitHub Pages has no robots.txt
// of its own (only the host root's counts), so search engines find this through that link and Search Console.
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site, url }) => {
  // This file sits at the site's base (/blook/sitemap.xml), so the pages are next to it.
  const home = new URL('./', new URL(url.pathname, site));
  const urls = ['', 'viewer/'].map((path) => new URL(path, home).href);
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((loc) => `  <url><loc>${loc}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
