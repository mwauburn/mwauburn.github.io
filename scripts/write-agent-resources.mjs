import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

function publish(file, content) {
  for (const base of ['.', 'dist']) {
    const target = join(base, file);
    mkdirSync(dirname(target), {recursive: true});
    writeFileSync(target, content, 'utf8');
  }
}

export function writeAgentResources(routes, site = 'https://awaisahmd.me') {
  const lines = [
    '# Awais Ahmad Portfolio', '',
    '> Awais Ahmad builds Flutter and Android apps and writes about their architecture, state management, and AI integration.',
    '', '## Portfolio', '',
    `- [Profile](${site}/): Experience, skills and projects.`,
    `- [Projects](${site}/projects/): Mobile app portfolio.`,
    `- [Articles](${site}/blog/): Flutter development guides.`,
    `- [Contact](${site}/contact/): Project inquiries.`,
    `- [Resume (PDF)](${site}/resume.pdf): Professional background.`,
    '', '## Apps', '',
  ];
  for (const route of routes.filter(route => route.url.startsWith('/apps/'))) {
    if (route.stub.replaceAll('\\', '/') !== route.url.slice(1) + 'index.html') continue;
    lines.push(`- [${route.title.split(' | ')[0]}](${site}${route.url}): ${route.description}`);
  }
  lines.push('', '## Articles in Markdown', '');
  for (const { post, url } of routes.filter(route => route.post)) {
    const file = url.slice(1) + 'article.md';
    publish(file, `# ${post.title}\n\nBy [Awais Ahmad](${site}/), ${post.date}\n\n[Article page](${site}${url})\n\n${post.content.trim()}\n`);
    lines.push(`- [${post.title}](${site}/${file}): ${post.summary}`);
  }
  lines.push('', '## Optional', '', `- [Sitemap](${site}/sitemap.xml): Canonical portfolio pages.`, '');
  publish('llms.txt', lines.join('\n'));
}
