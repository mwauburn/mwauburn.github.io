/**
 * Generates route entry files (SPA stubs) with per-page SEO metadata.
 *
 * GitHub Pages serves this repo from root, so each clean URL needs an
 * index.html stub. Every stub used to be a verbatim copy of dist/index.html
 * with the same generic <title> and no meta description. This script injects
 * per-page <title>, meta description, canonical URL, Open Graph and Twitter
 * tags into each stub.
 *
 * Blog post metadata is read from src/data/portfolioData.ts (shared with
 * the interactive site), so new posts are picked up automatically.
 *
 * Runs as part of `npm run build`.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ArticleBody, ArticleByline } from '../src/components/BlogPostPage.tsx';
import { blogPostsData, translations } from '../src/data/portfolioData.ts';
import Hero from '../src/components/Hero.tsx';
import { writeAgentResources } from './write-agent-resources.mjs';
import { writeSitemap } from './write-sitemap.mjs';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd());
const SITE = 'https://awaisahmd.me';
const SITE_NAME = 'Awais Ahmad Portfolio';
const DEFAULT_TITLE = 'Awais Ahmad | Flutter & Mobile App Developer';
const HOME_DESCRIPTION =
  'Awais Ahmad is a Flutter and mobile app developer based in Pakistan, available for remote projects worldwide. Explore his apps, experience and Flutter guides.';

// ---------------------------------------------------------------------------
// Static routes: stub path -> SEO metadata
// ---------------------------------------------------------------------------
const STATIC_ROUTES = [
  {
    stub: 'index.html', // home
    title: DEFAULT_TITLE,
    description: HOME_DESCRIPTION,
    url: '/',
  },
  {
    stub: 'ur/index.html',
    title: 'اویس احمد | فلٹر اور موبائل ایپ ڈویلپر',
    description: 'اویس احمد پاکستان میں مقیم موبائل ایپ ڈویلپر ہیں۔ ان کے فلٹر پروجیکٹس، تجربے اور تکنیکی مضامین دیکھیں یا کسی پروجیکٹ کے لیے رابطہ کریں۔',
    url: '/ur/',
  },
  {
    stub: 'blog/index.html',
    title: 'Blog | Awais Ahmad — Flutter & Mobile App Development',
    description:
      'Technical articles by Awais Ahmad on Flutter development: state management, clean architecture, AI integration, AI agents, and MCP servers.',
    url: '/blog/',
  },
  {
    stub: 'projects/index.html',
    title: 'Projects | Awais Ahmad — Mobile Apps by a Flutter Developer',
    description:
      'Explore mobile apps built by Awais Ahmad: Shukar Daily gratitude journal, Lumina ingredient scanner, PackPrep travel packing, and more.',
    url: '/projects/',
  },
  {
    stub: 'contact/index.html',
    title: 'Contact | Awais Ahmad — Flutter App Developer',
    description:
      'Get in touch with Awais Ahmad for Flutter and mobile app development projects, collaborations, or consultations.',
    url: '/contact/',
  },
  {
    stub: 'terms/index.html',
    title: 'Terms of Use | Awais Ahmad',
    description: 'Terms of use for the Awais Ahmad portfolio website.',
    url: '/terms/',
  },
  {
    stub: 'privacy/index.html',
    title: 'Privacy Policy | Awais Ahmad',
    description: 'How the Awais Ahmad portfolio website handles data, cookies, and user privacy.',
    url: '/privacy/',
  },
  {
    stub: path.join('apps', 'shukar-daily', 'index.html'),
    title: 'Shukar Daily — Islamic Gratitude Journal & Counter App | Awais Ahmad',
    description:
      'Shukar Daily is an offline-first Islamic gratitude journal and dhikr counter app by Awais Ahmad. Available on Google Play.',
    url: '/apps/shukar-daily/',
    app: { name: 'Shukar Daily', category: 'LifestyleApplication', download: 'https://play.google.com/store/apps/details?id=com.shukrdaily.shukar_daily' },
    image: '/app-icons/shukar-daily.png',
  },
  {
    stub: path.join('apps', 'lumina', 'index.html'),
    title: 'Lumina — Cosmetic Ingredient Scanner & Skin Safety App | Awais Ahmad',
    description:
      'Lumina scans cosmetic ingredients and analyzes skin safety in seconds. A Flutter app by Awais Ahmad.',
    url: '/apps/lumina/',
    app: { name: 'Lumina', category: 'LifestyleApplication', download: 'https://play.google.com/store/apps/details?id=com.lumina.skincare' },
    image: '/app-icons/lumina.png',
  },
  {
    stub: path.join('apps', 'bluetooth-chat', 'index.html'),
    title: 'Bluetooth Chat - Offline Chat | Awais Ahmad',
    description: 'Chat with nearby phones over Bluetooth. Share messages, photos, and voice notes in one-to-one and group conversations without internet access.',
    url: '/apps/bluetooth-chat/',
    image: '/app-icons/bluetooth-chat.jpg',
  },
  {
    stub: path.join('apps', 'notify', 'index.html'),
    title: 'Notify - Notification Alert | Awais Ahmad',
    description: 'Filter Android notifications by app, conversation, or keyword. Search recent messages on your phone and set follow-up reminders.',
    url: '/apps/notify/',
    image: '/app-icons/priority-alerts.png',
  },
  {
    stub: path.join('apps', 'priority-alerts', 'index.html'),
    title: 'Notify - Notification Alert | Awais Ahmad',
    description: 'Filter Android notifications by app, conversation, or keyword. Search recent messages on your phone and set follow-up reminders.',
    url: '/apps/notify/',
    image: '/app-icons/priority-alerts.png',
  },
  {
    // PackPrep page (canonical URL used by the app itself)
    stub: path.join('apps', 'packprep', 'index.html'),
    title: 'PackPrep — Travel Packing List & Trip Planning App | Awais Ahmad',
    description:
      'PackPrep builds smart travel packing lists and plans trips with ease. A Flutter app by Awais Ahmad.',
    url: '/apps/packprep/',
    image: '/app-icons/packsavvy.png',
  },
  {
    // /apps/packsavvy serves the same page as /apps/packprep; canonical points
    // at the packprep URL so search engines consolidate the duplicate.
    stub: path.join('apps', 'packsavvy', 'index.html'),
    title: 'PackPrep — Travel Packing List & Trip Planning App | Awais Ahmad',
    description:
      'PackPrep builds smart travel packing lists and plans trips with ease. A Flutter app by Awais Ahmad.',
    url: '/apps/packprep/',
    image: '/app-icons/packsavvy.png',
  },
  {
    // 404.html is the SPA fallback; it renders the home page for unknown URLs.
    stub: '404.html',
    title: DEFAULT_TITLE,
    description: HOME_DESCRIPTION,
    url: '/',
  },
];

// ---------------------------------------------------------------------------
// HTML head injection
// ---------------------------------------------------------------------------
const escapeAttr = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function buildHeadTags({ title, description, url, stub, post, app, ogType = 'website', image }) {
  const lines = [
    `<title>${escapeAttr(title)}</title>`,
    `<meta name="description" content="${escapeAttr(description)}" />`,
    `<link rel="canonical" href="${escapeAttr(SITE + url)}" />`,
    `<meta property="og:site_name" content="${escapeAttr(SITE_NAME)}" />`,
    `<meta property="og:type" content="${escapeAttr(ogType)}" />`,
    `<meta property="og:title" content="${escapeAttr(title)}" />`,
    `<meta property="og:description" content="${escapeAttr(description)}" />`,
    `<meta property="og:url" content="${escapeAttr(SITE + url)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
  ];
  const isHome = stub === 'index.html' || stub === 'ur/index.html';
  if (isHome) {
    for (const [lang, pathname] of [['en', '/'], ['ur', '/ur/'], ['x-default', '/']]) {
      lines.push(`<link rel="alternate" hreflang="${lang}" href="${SITE}${pathname}" />`);
    }
  }
  if (image) {
    lines.push(`<meta property="og:image" content="${escapeAttr(SITE + image)}" />`);
    lines.push(`<meta name="twitter:image" content="${escapeAttr(SITE + image)}" />`);
  }
  if (stub === '404.html') {
    lines.push('<meta name="robots" content="noindex" />');
  } else if (post || isHome || app) {
    const author = { '@type': 'Person', '@id': SITE + '/#author', name: 'Awais Ahmad', url: SITE + '/',
      jobTitle: 'Mobile App Developer', sameAs: ['https://github.com/iawaisahmd', 'https://www.linkedin.com/in/iawaisahmd'] };
    const schema = post
      ? { '@type': 'BlogPosting', headline: post.title, description, author, inLanguage: 'en',
          datePublished: new Date(post.date + ' 00:00:00 UTC').toISOString().slice(0, 10),
          image: SITE + image, mainEntityOfPage: SITE + url }
      : app ? { '@type': 'MobileApplication', name: app.name, operatingSystem: 'Android',
          applicationCategory: app.category, description, url: SITE + url, downloadUrl: app.download, image: SITE + image }
      : { '@type': 'ProfilePage', url: SITE + url, inLanguage: url === '/ur/' ? 'ur' : 'en', mainEntity: author };
    const json = JSON.stringify({ '@context': 'https://schema.org', ...schema }).replace(/</g, '\\u003c');
    lines.push(`<script type="application/ld+json">${json}</script>`);
  }
  return lines.join('\n    ');
}

function injectMeta(templateHtml, meta, routes) {
  // Idempotent: remove any previously generated block before injecting.
  let html = templateHtml.replace(/[ \t]*<!-- seo:generated -->[\s\S]*?<!-- \/seo:generated -->\n?/g, '');
  const tags = buildHeadTags(meta);
  const block = `    <!-- seo:generated -->\n    ${tags}\n    <!-- /seo:generated -->`;
  const titleRegex = /[ \t]*<title>[\s\S]*?<\/title>/;
  if (!titleRegex.test(html)) {
    throw new Error('dist/index.html template has no <title> tag to replace');
  }
  const directory = meta.url === '/blog/' ? '/blog/' : meta.url === '/projects/' ? '/apps/' : null;
  const links = routes.filter(route =>
    route.stub.replaceAll(path.sep, '/') === route.url.slice(1) + 'index.html' &&
    (route.url !== meta.url || meta.stub === '404.html') &&
    (directory ? route.url.startsWith(directory) : ['/', '/projects/', '/blog/', '/contact/', '/privacy/', '/terms/'].includes(route.url)));
  const navigation = links.map(route =>
    `<li><a href="${escapeAttr(route.url)}">${escapeAttr(route.post?.title ?? route.title)}</a></li>`
  ).join('');
  const heading = meta.stub === '404.html' ? 'Page not found' : meta.post?.title ?? meta.title;
  const description = meta.stub === '404.html' ? 'Explore the portfolio using the links below.' : meta.description;
  const article = meta.post ? renderToStaticMarkup([
    createElement(ArticleByline, { key: 'byline', date: meta.post.date }),
    createElement(ArticleBody, { key: 'article', content: meta.post.content })
  ]) : '';
  const home = meta.stub === 'index.html' || meta.stub === 'ur/index.html';
  const urdu = meta.url === '/ur/';
  const language = urdu ? 'ur' : 'en';
  const hero = home ? renderToStaticMarkup(createElement(Hero, { t: translations[language], language })) : '';
  const switchLink = home ? (urdu ? '<a href="/" lang="en">English</a>' : '<a href="/ur/" lang="ur">اردو</a>') : '';
  const urduNav = '<li><a href="/projects/">پروجیکٹس</a></li><li><a href="/blog/">تکنیکی مضامین</a></li><li><a href="/contact/">رابطہ کریں</a></li>';
  if (urdu) html = html.replace('<html lang="en">', '<html lang="ur" dir="rtl">');
  const storeLink = meta.app ? `<p><a href="${escapeAttr(meta.app.download)}">View ${escapeAttr(meta.app.name)} on Google Play</a></p>` : '';
  const body = `<main>${hero || `<h1>${escapeAttr(heading)}</h1>`}<p>${escapeAttr(description)}</p>${article}${storeLink}${switchLink}<nav aria-label="${urdu ? 'متعلقہ صفحات' : 'Related pages'}"><ul>${urdu ? urduNav : navigation}</ul></nav></main>`;
  return html.replace(titleRegex, () => block).replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const templatePath = path.join(ROOT, 'dist', 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Template not found: ${templatePath}. Run "vite build" first.`);
  }
  fs.copyFileSync(path.join(ROOT, 'resume.pdf'), path.join(ROOT, 'dist', 'resume.pdf'));
  const template = fs.readFileSync(templatePath, 'utf8');
  for (const match of template.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:css|js))"/g)) {
    const asset = match[1].slice(1);
    fs.copyFileSync(path.join(ROOT, 'dist', asset), path.join(ROOT, asset));
  }

  const blogRoutes = blogPostsData.map((post) => ({
    stub: path.join('blog', post.id, 'index.html'),
    title: `${post.title} | Awais Ahmad`,
    description: post.summary,
    url: `/blog/${post.id}/`,
    post,
    ogType: 'article',
    image: `/assets/blog-${post.id}.png`,
  }));

  const routes = [...STATIC_ROUTES, ...blogRoutes];
  writeAgentResources(routes, SITE);
  const written = [];
  const changedUrls = new Set();

  for (const route of routes) {
    const outPath = path.join(ROOT, route.stub);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const page = injectMeta(template, route, routes);
    const changed = !fs.existsSync(outPath) || fs.readFileSync(outPath, 'utf8') !== page;
    if (changed) changedUrls.add(SITE + route.url);
    const distPath = path.join(ROOT, 'dist', route.stub);
    fs.mkdirSync(path.dirname(distPath), { recursive: true });
    fs.writeFileSync(distPath, page, 'utf8');
    fs.writeFileSync(outPath, page, 'utf8');
    written.push(route.stub);
  }

  writeSitemap(routes, changedUrls, SITE);

  console.log(`[route-stubs] Wrote ${written.length} route files with per-page SEO metadata:`);
  for (const file of written) console.log(`  - ${file}`);
}

main().catch((error) => {
  console.error('[route-stubs] Failed:', error.message);
  process.exit(1);
});

