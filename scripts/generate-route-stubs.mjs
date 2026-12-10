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
import { ArticleBody } from '../src/components/BlogPostPage.tsx';
import { blogPostsData } from '../src/data/portfolioData.ts';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd());
const SITE = 'https://awaisahmd.me';
const SITE_NAME = 'Awais Ahmad Portfolio';
const DEFAULT_TITLE = 'Awais Ahmad | Flutter & Mobile App Developer';
const HOME_DESCRIPTION =
  'Portfolio of Awais Ahmad — Flutter and mobile app developer building high-performance, AI-powered apps. Explore projects, articles, and get in touch.';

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
    image: '/app-icons/shukar-daily.png',
  },
  {
    stub: path.join('apps', 'lumina', 'index.html'),
    title: 'Lumina — Cosmetic Ingredient Scanner & Skin Safety App | Awais Ahmad',
    description:
      'Lumina scans cosmetic ingredients and analyzes skin safety in seconds. A Flutter app by Awais Ahmad.',
    url: '/apps/lumina/',
    image: '/app-icons/lumina.png',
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

function buildHeadTags({ title, description, url, stub, post, ogType = 'website', image }) {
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
  if (image) {
    lines.push(`<meta property="og:image" content="${escapeAttr(SITE + image)}" />`);
    lines.push(`<meta name="twitter:image" content="${escapeAttr(SITE + image)}" />`);
  }
  if (stub === '404.html') {
    lines.push('<meta name="robots" content="noindex" />');
  } else if (post || url === '/') {
    const author = { '@type': 'Person', name: 'Awais Ahmad', url: SITE + '/' };
    const schema = post
      ? { '@type': 'BlogPosting', headline: post.title, description, author,
          datePublished: new Date(post.date + ' 00:00:00 UTC').toISOString().slice(0, 10),
          image: SITE + image, mainEntityOfPage: SITE + url }
      : { '@type': 'ProfilePage', url: SITE + '/', mainEntity: author };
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
  const article = meta.post ? renderToStaticMarkup(createElement(ArticleBody, { content: meta.post.content })) : '';
  const body = `<main><h1>${escapeAttr(heading)}</h1><p>${escapeAttr(description)}</p>${article}<nav aria-label="Related pages"><ul>${navigation}</ul></nav></main>`;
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
  const written = [];

  for (const route of routes) {
    const outPath = path.join(ROOT, route.stub);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const page = injectMeta(template, route, routes);
    const distPath = path.join(ROOT, 'dist', route.stub);
    fs.mkdirSync(path.dirname(distPath), { recursive: true });
    fs.writeFileSync(distPath, page, 'utf8');
    fs.writeFileSync(outPath, page, 'utf8');
    written.push(route.stub);
  }

  console.log(`[route-stubs] Wrote ${written.length} route files with per-page SEO metadata:`);
  for (const file of written) console.log(`  - ${file}`);
}

main().catch((error) => {
  console.error('[route-stubs] Failed:', error.message);
  process.exit(1);
});

