import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = path => readFileSync(path, 'utf8');
const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]));
assert.ok(urls.length > 0);
const reachable = new Set(['/']);
for (const url of urls) {
  const file = url.pathname.slice(1) + 'index.html';
  const html = read(file);
  assert.equal(html, read('dist/' + file), file);
  assert.ok(html.includes(`rel="canonical" href="${url.href}"`), file);
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, file);
  for (const [, asset] of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
    assert.ok(existsSync(asset.slice(1)), asset);
  }
  if (url.pathname.startsWith('/blog/') && url.pathname !== '/blog/') {
    const schema = JSON.parse(html.match(/application\/ld\+json">([^<]+)</)[1]);
    assert.equal(schema.mainEntityOfPage, url.href);
    assert.ok(html.includes('<h2'), file);
  }
}
for (const page of reachable) {
  const html = read(page.slice(1) + 'index.html');
  for (const [, link] of html.matchAll(/<a href="(\/[^"#?]*\/)"/g)) reachable.add(link);
}
for (const url of urls) assert.ok(reachable.has(url.pathname), url.pathname);
console.log(`Verified canonical URLs, static content and crawl paths for ${urls.length} sitemap pages.`);

for (const pathname of ['', 'ur/']) {
  const html = read(pathname + 'index.html');
  assert.ok(html.includes(`<html lang="${pathname ? 'ur' : 'en'}"`));
  for (const [language, path] of [['en', '/'], ['ur', '/ur/'], ['x-default', '/']]) {
    assert.ok(html.includes(`hreflang="${language}" href="https://awaisahmd.me${path}"`));
  }
}

assert.equal(read('sitemap.xml'), read('public/sitemap.xml'));
assert.equal(read('sitemap.xml'), read('dist/sitemap.xml'));
assert.equal(urls.length, new Set(urls.map(url => url.href)).size);
const dates = [...read('sitemap.xml').matchAll(/<lastmod>([^<]+)<\/lastmod>/g)];
assert.equal(dates.length, urls.length);
for (const [, date] of dates) {
  assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(date <= new Date().toISOString().slice(0, 10));
}
