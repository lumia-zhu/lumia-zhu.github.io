import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';
import hljs from 'highlight.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, '_site');
const read = (name) => readFile(path.join(root, name), 'utf8');
const escape = (text) => String(text).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const posts = JSON.parse(await read('blog/posts.json')).sort((a, b) => b.date.localeCompare(a.date));
const seen = new Set();
for (const post of posts) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug) || seen.has(post.slug)) {
    throw new Error(`Invalid or duplicate article slug: ${post.slug}`);
  }
  if (!post.title || !/^\d{4}-\d{2}-\d{2}$/.test(post.date) || !['en', 'zh-CN'].includes(post.lang)) {
    throw new Error(`Missing title, date, or supported language for ${post.slug}`);
  }
  seen.add(post.slug);
}

// Checkout mtimes change on every deploy. Use the latest content commit site-wide.
const updatedAt = new Date(execFileSync('git', [
  'log', '-1', '--format=%cI', '--', ':(glob)**/*.html', 'blog', 'images',
  'papers', 'papers.json', 'projects/*/assets/*', 'projects/*/*.bib'
], { cwd: root, encoding: 'utf8' }).trim());
if (Number.isNaN(updatedAt.valueOf())) throw new Error('Missing site content history');
const dateOptions = { timeZone: 'Asia/Shanghai', year: 'numeric' };
const footer = (await read('inc/footer.html')).replace(/<!--[\s\S]*?-->/g, '').trim()
  .replace('{{year}}', new Date().toLocaleDateString('en-US', dateOptions))
  .replace('{{month}}', updatedAt.toLocaleDateString('sv-SE', { ...dateOptions, month: '2-digit' }))
  .replace('{{updated}}', updatedAt.toLocaleDateString('en-US', { ...dateOptions, month: 'long' }));

// Recreate only the generated directory, using Node's filesystem API.
// It is always the fixed _site child of this repository.
const { rm } = await import('node:fs/promises');
if (path.dirname(output) !== path.resolve(root) || path.basename(output) !== '_site') {
  throw new Error('Refusing to remove a directory outside this project’s _site output.');
}
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const directory of ['css', 'js', 'fonts', 'images', 'papers', 'projects', 'blog/images', 'blog/posts']) {
  await cp(path.join(root, directory), path.join(output, directory), { recursive: true });
}
await cp(path.join(root, 'favicon.ico'), path.join(output, 'favicon.ico'));
await cp(path.join(root, 'blog/posts.json'), path.join(output, 'blog/posts.json'));

// Keep the original /papers/ links. Scholar expects the full text alongside the abstract.
const papers = JSON.parse(await read('papers.json'));
for (const [slug, { pageTitle, pdf, citation }] of Object.entries(papers)) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !/^papers\/[a-z0-9-]+\.pdf$/.test(pdf)) {
    throw new Error(`Invalid paper path: ${slug}, ${pdf}`);
  }
  const folder = path.join(output, 'projects', slug);
  const file = path.join(folder, 'index.html');
  const html = await readFile(file, 'utf8');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
  if (!canonical || !html.includes('<!-- PAPER_METADATA -->')) {
    throw new Error(`${slug}: missing canonical URL or paper metadata placeholder`);
  }
  const tags = [
    `<title>${escape(pageTitle)}</title>`,
    `<meta name="author" content="${escape(citation.author.join(', '))}">`
  ];
  const fields = {
    ...citation,
    abstract_html_url: canonical,
    pdf_url: new URL('paper.pdf', canonical).href
  };
  for (const [name, values] of Object.entries(fields)) {
    if (!/^[a-z_]+$/.test(name)) throw new Error(`${slug}: invalid citation field ${name}`);
    for (const value of Array.isArray(values) ? values : [values]) {
      tags.push(`<meta name="citation_${name}" content="${escape(value)}">`);
    }
  }
  await writeFile(file, html.replace('<!-- PAPER_METADATA -->', () => tags.join('\n  ')));
  await cp(path.join(output, pdf), path.join(folder, 'paper.pdf'));
}

const articleUrl = (post) => `/blog/${post.slug}/`;
const cards = posts.map((post) => `
  <a class="blog-card" href="${articleUrl(post)}" lang="${post.lang}">
    <div class="blog-card-meta"><time class="blog-card-date" datetime="${post.date}">${post.date}</time></div>
    <h2>${escape(post.title)}</h2>
    ${post.summary ? `<p class="blog-card-summary">${escape(post.summary)}</p>` : ''}
  </a>`).join('\n');

for (const name of ['index.html', 'publications.html', 'experience.html', 'blog.html', 'blog-post.html']) {
  let html = await read(name);
  html = html.replace('<!-- BLOG_POSTS -->', cards);
  const legacyLinks = posts.map((post) => `<li lang="${post.lang}"><a href="${articleUrl(post)}">${escape(post.title)}</a></li>`).join('\n');
  html = html.replace('<!-- LEGACY_POST_LINKS -->', legacyLinks);
  // The redirect uses only known article identifiers; it never fetches Markdown.
  html = html.replace('/* LEGACY_POST_SLUGS */ []', JSON.stringify(posts.map((post) => post.slug)));
  await writeFile(path.join(output, name), html);
}

const template = await read('_templates/post.html');
const parser = new Marked({
  gfm: true,
  breaks: true,
  renderer: {
    code({ text, lang }) {
      const language = (lang || '').split(/\s+/)[0];
      const highlighted = language && hljs.getLanguage(language)
        ? hljs.highlight(text, { language }).value : escape(text);
      return `<pre><code class="hljs${language ? ` language-${escape(language)}` : ''}">${highlighted}</code></pre>\n`;
    }
  }
});

for (const post of posts) {
  const markdown = await read(`blog/posts/${post.slug}.md`);
  const tokens = parser.lexer(markdown);
  const depths = [];
  parser.walkTokens(tokens, (token) => { if (token.type === 'heading') depths.push(token.depth); });
  const shift = depths.length ? 2 - Math.min(...depths) : 0;
  parser.walkTokens(tokens, (token) => {
    if (token.type === 'heading') token.depth = Math.min(6, token.depth + shift);
  });
  let body = parser.parser(tokens);
  // Existing Markdown image paths were relative to the old root-level article page.
  body = body.replace(/(src|href)="(?:\.\/)?blog\/images\//g, '$1="/blog/images/');
  if (post.lang === 'en') {
    body = body.replace(/<p>([\s\S]*?)<\/p>/g, (html, text) => /[\u3400-\u9fff]/.test(text)
      ? `<p lang="zh-CN">${text}</p>` : html);
  }
  const replacements = {
    language: post.lang,
    title: escape(post.title),
    summary: escape(post.summary || post.title),
    date: post.date,
    tags: (post.tags || []).map((tag) => `<span class="post-tag" lang="en">${escape(tag)}</span>`).join(''),
    body,
    codeStyles: /<pre><code/.test(body) ? '<link rel="stylesheet" href="/css/highlight.css">' : ''
  };
  const html = template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in replacements)) throw new Error(`Unknown template field: ${key}`);
    return replacements[key];
  });
  const folder = path.join(output, 'blog', post.slug);
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, 'index.html'), html);
}

await cp(path.join(root, 'node_modules/highlight.js/styles/atom-one-dark.min.css'), path.join(output, 'css/highlight.css'));
// Process the shared footer after copying project pages and generating articles.
for (const name of await readdir(output, { recursive: true })) {
  if (!name.endsWith('.html')) continue;
  const file = path.join(output, name);
  const html = (await readFile(file, 'utf8')).replace('<div data-include="inc/footer.html"></div>', footer)
    // Project links can appear in News or point from one paper to another.
    // Use the destination's PDF stem, which may differ from the project slug.
    .replace(/<a\b[^>]*\bdata-resource="project"[^>]*>/g, (tag) => {
      const href = tag.match(/\shref="([^"]+)"/)?.[1];
      const url = new URL(href, 'https://lumia-zhu.github.io/' + name.split(path.sep).join('/'));
      const slug = url.pathname.match(/^\/projects\/([^/]+)\/(?:index\.html)?$/)?.[1];
      const pdf = papers[slug]?.pdf;
      if (!pdf || url.origin !== 'https://lumia-zhu.github.io') {
        throw new Error(`${name}: unknown project link ${href}`);
      }
      return tag.replace(/^<a\b/, `<a data-paper-id="${path.basename(pdf, '.pdf')}"`);
    });
  const head = ['<link rel="stylesheet" href="/css/footer.css">'];
  if (!['experience.html', 'blog-post.html'].includes(name)) {
    head.push('<script defer src="/js/analytics.js?v=3"></script>');
  }
  await writeFile(file, html.replace('</head>', head.join('\n') + '\n</head>'));
}
await writeFile(path.join(output, '.nojekyll'), '');
console.log(`Built ${posts.length} static articles, 5 root pages, and project pages in _site.`);
