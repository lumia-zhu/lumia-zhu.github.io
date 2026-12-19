import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../_site/', import.meta.url));
const files = [];
async function collect(folder) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const name = path.join(folder, entry.name);
    if (entry.isDirectory()) await collect(name);
    else if (entry.name.endsWith('.html')) files.push(name);
  }
}
await collect(root);
let links = 0;
let sharedFooter;
for (const file of files) {
  const html = await readFile(file, 'utf8');
  const name = path.relative(root, file);
  const footers = html.match(/<footer\b[\s\S]*?<\/footer>/g) || [];
  assert.equal(footers.length, 1, `${name}: expected one footer`);
  sharedFooter ??= footers[0];
  assert.equal(footers[0], sharedFooter, `${name}: inconsistent site footer`);
  assert(html.includes('href="/css/footer.css"'), `${name}: missing shared footer stylesheet`);
  const expectedTags = ['experience.html', 'blog-post.html'].includes(name) ? 0 : 1;
  assert.equal((html.match(/src="\/js\/analytics\.js(?:\?v=\d+)?"/g) || []).length, expectedTags, `${name}: analytics coverage`);
  assert(!/analytics-choice|analytics-settings|data-consent=/.test(html), `${name}: unexpected analytics prompt`);
  assert(!html.includes('googletagmanager.com/gtag'), `${name}: analytics must respect consent`);
  for (const [, anchor] of html.matchAll(/(<a\b[^>]*href="(?:[^"]*papers\/[^"]*\.pdf|mailto:zihaozhu9-c@[^"]*)"[^>]*>)/g)) {
    assert(/data-(resource|contact)=/.test(anchor), `${name}: missing event category on ${anchor}`);
  }
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${name}: expected one page title`);
  assert.equal((html.match(/<main\b/g) || []).length, 1, `${name}: expected one main landmark`);
  assert(!/Loading (?:post|posts)|data-include=|\{\{\w+\}\}/.test(html), `${name}: unresolved dynamic content`);
  assert(!/jquery|plugins\.js|modernizr|vendor\.css|cdnjs\.cloudflare/.test(html), `${name}: old browser dependencies`);
  let previous = 0;
  for (const [, level] of html.matchAll(/<h([1-6])\b/g)) {
    const depth = Number(level);
    if (previous) assert(depth <= previous + 1, `${name}: skipped heading level h${previous} to h${depth}`);
    previous = depth;
  }
  for (const [, value] of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
    if (!value || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(value)) continue;
    const url = new URL(value.replaceAll('&amp;', '&'), `https://local.test/${name.split(path.sep).join('/')}`);
    let target = path.join(root, decodeURIComponent(url.pathname));
    if (url.pathname.endsWith('/')) target = path.join(target, 'index.html');
    await access(target).catch(() => { throw new Error(`${name}: missing local link ${value}`); });
    if (url.hash && target.endsWith('.html')) {
      const linked = await readFile(target, 'utf8');
      const id = decodeURIComponent(url.hash.slice(1));
      assert(linked.includes(`id="${id}"`), `${name}: missing anchor ${value}`);
    }
    links++;
  }
}
assert.match(sharedFooter, /&copy; \d{4} Zihao ZHU<\/span>/);
const timestamp = sharedFooter.match(/Last updated <time datetime="(\d{4}-(?:0[1-9]|1[0-2]))">([^<]+)<\/time>/);
assert(timestamp, 'Footer needs a year-month timestamp');
const month = new Date(timestamp[1] + '-01T00:00:00Z');
assert.equal(timestamp[2], month.toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long' }));
const css = await readFile(path.join(root, 'css/main.css'), 'utf8');
for (const [, value] of css.matchAll(/@import url\("([^"]+)"\)/g)) await access(path.join(root, 'css', value.split('?')[0]));
const fonts = await readFile(path.join(root, 'css/fonts.css'), 'utf8');
for (const [, value] of fonts.matchAll(/url\(['"]([^'"]+)['"]\)/g)) await access(path.resolve(root, 'css', value));
console.log(`Checked ${files.length} HTML pages, shared footer (${timestamp[2]}), ${links} local links, heading order, and font assets.`);
