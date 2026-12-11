import fs from 'node:fs';
import path from 'node:path';

export function writeSitemap(routes, changedUrls, site) {
  const previous = fs.readFileSync('public/sitemap.xml', 'utf8');
  const dates = new Map([...previous.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)]
    .map(([, url, date]) => [url, date]));
  const today = new Date().toISOString().slice(0, 10);
  const entries = routes
    .filter(route => route.stub.replaceAll(path.sep, '/') === route.url.slice(1) + 'index.html')
    .map(route => {
      const url = site + route.url;
      const date = changedUrls.has(url) ? today : dates.get(url) ?? today;
      const escapedUrl = url.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
      return `  <url><loc>${escapedUrl}</loc><lastmod>${date}</lastmod></url>`;
    });
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.join('\n') + '\n</urlset>\n';
  for (const directory of ['public', '.', 'dist']) {
    fs.writeFileSync(path.join(directory, 'sitemap.xml'), sitemap, 'utf8');
  }
}
