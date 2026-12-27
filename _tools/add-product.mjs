// Copies a product's built landing page into /<product>/ on this site. No packages, needs Node 18 or later.
//   node _tools/add-product.mjs <product> <folder with the built page>          preview: drafts must be noindex, finished pages may be open to search
//   node _tools/add-product.mjs <product> <folder with the built page> --live   the public version: no drafts or gaps allowed
// Kits build for their own domain ("/assets/…"). This moves those links under /<product>/ and checks nothing was missed.
// Folders starting with _ are never published by GitHub Pages, so this file stays private to the repository.
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOST = 'https://chaitanyashahare.com';
const TAKEN = ['articles', 'assets', 'categories', 'contact', 'images', 'projects', 'tags'];
const live = process.argv.includes('--live');
const [product, from] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const stop = (why) => { console.error(`Not added. ${why}`); process.exit(1); };

if (!product || !from) stop('Usage: node _tools/add-product.mjs <product> <built folder> [--live]');
if (!/^[a-z0-9][a-z0-9-]*$/.test(product) || TAKEN.includes(product)) stop(`"${product}" can't be used as an address.`);
if (!existsSync(join(from, 'index.html'))) stop(`There is no index.html in ${from}.`);

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, product), base = `/${product}`;
const walk = (dir) => readdirSync(dir).flatMap((n) => { const f = join(dir, n); return statSync(f).isDirectory() ? walk(f) : [f]; });

// What the kit has at its top level, e.g. assets, privacy, guides. Only links to these are moved.
const top = readdirSync(from).filter((n) => !n.startsWith('.')).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const inKit = new RegExp(`(["'\`(=]|url\\(["']?)/(?=(?:${top.join('|')})(?:[/"'\`)?#]|$))`, 'g');
const move = (text) => text
  .replaceAll('https://your-domain.example', HOST + base)
  .replace(/\b(href|src|poster|action)="\/(?=["#?])/g, `$1="${base}/`)
  .replace(/location\.origin \+ (['"`])\/\1/g, `location.origin + $1${base}/$1`)
  .replace(inKit, `$1${base}/`);

rmSync(out, { recursive: true, force: true });
cpSync(from, out, { recursive: true, filter: (f) => !/(^|\/)\.[^/]+$/.test(relative(from, f)) });
// GitHub Pages only reads these two from the top of the site, so copies in a sub-folder do nothing.
for (const f of ['404.html', 'robots.txt']) rmSync(join(out, f), { force: true });

const files = walk(out), problems = [];
const isPage = (f) => extname(f) === '.html';
const isDraft = (html) => /class="(draft|gap)"/.test(html);
for (const f of files) if (['.html', '.css', '.js', '.mjs', '.xml', '.json', '.webmanifest', '.svg'].includes(extname(f))) writeFileSync(f, move(readFileSync(f, 'utf8')));

// Links to a draft page say so.
const drafts = files.filter((f) => isPage(f) && isDraft(readFileSync(f, 'utf8'))).map((f) => `/${relative(root, dirname(f))}/`);
for (const f of files.filter(isPage)) {
  let html = readFileSync(f, 'utf8');
  for (const d of drafts) html = html.replace(new RegExp(`(<nav[^>]*>.*?</nav>)`, 'gs'), (nav) => nav.replace(new RegExp(`(<a href="${d}">[^<]*?)( \\(draft\\))?</a>`, 'g'), '$1 (draft)</a>'));
  writeFileSync(f, html);
}

for (const f of files.filter((x) => ['.html', '.css', '.js', '.xml'].includes(extname(x)))) {
  const text = readFileSync(f, 'utf8'), name = relative(root, f);
  const refs = [...text.matchAll(/\b(?:href|src|poster|action)="(\/[^"]*)"|url\(["']?(\/[^)"']*)|(https:\/\/chaitanyashahare\.com[^"'<\s\\]*)/g)].map((m) => m[1] ?? m[2] ?? m[3].slice(HOST.length));
  for (const ref of new Set(refs)) {
    const path = ref.split(/[?#]/)[0];
    if (!path.startsWith(`${base}/`)) problems.push(`${name} links outside ${base}/: ${ref || '/'}`);
    else if (!path.includes('$') && !existsSync(join(root, path.endsWith('/') ? `${path}index.html` : path))) problems.push(`${name} links to a missing file: ${ref}`);
  }
  if (/your-domain\.example|localhost/.test(text)) problems.push(`${name} still has a stand-in address`);
  if (isPage(f)) {
    const hidden = /<meta name="robots" content="noindex/.test(text);
    if (!live && !hidden && isDraft(text)) problems.push(`${name} is a draft that search engines could list. It needs noindex`);
    if (live && isDraft(text)) problems.push(`${name} is still a draft or has gaps`);
    if (!/<link rel="canonical"/.test(text)) problems.push(`${name} has no canonical link`);
  }
}
if (problems.length) stop(`Fix these in the kit, or here:\n${problems.map((p) => `  - ${p}`).join('\n')}\n${product}/ was written so you can look, but don't commit it.`);
console.log(`Added ${product}/ (${files.filter(isPage).length} pages, ${(files.reduce((n, f) => n + statSync(f).size, 0) / 1e6).toFixed(1)} MB, ${files.filter((f) => isPage(f) && !/<meta name="robots" content="noindex/.test(readFileSync(f, 'utf8'))).length} open to search).`);
if (existsSync(join(out, 'sitemap.xml')) && /<loc>/.test(readFileSync(join(out, 'sitemap.xml'), 'utf8'))) console.log(`robots.txt needs this line, if it isn't there yet:\nSitemap: ${HOST}${base}/sitemap.xml`);
