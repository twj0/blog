const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const yaml = require('js-yaml');

function findHtmlFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? findHtmlFiles(file) : entry.name.endsWith('.html') ? [file] : [];
  });
}

try {
  const site = yaml.load(fs.readFileSync('_config.yml', 'utf8'));
  const config = process.argv.includes('--cloudflare')
    ? { ...site, ...yaml.load(fs.readFileSync('_config.cloudflare.yml', 'utf8')) }
    : site;
  const output = config.public_dir || 'public';
  const htmlFiles = findHtmlFiles(output);
  assert.ok(htmlFiles.length > 0, 'No HTML generated.');
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /^<!DOCTYPE html>/i, `Invalid DOCTYPE: ${file}`);
    assert.match(html, /<html[\s>]/i, `Missing HTML element: ${file}`);
    assert.equal((html.match(/<!DOCTYPE html>/gi) || []).length, 1, `Duplicate DOCTYPE: ${file}`);
    const head = /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(html);
    assert.ok(head, `Missing HTML head: ${file}`);
    assert.match(head[1], /<meta\b[^>]*name="robots"[^>]*content="noindex,\s*nofollow"[^>]*>/i,
      `Missing search indexing restriction: ${file}`);
  }
  const database = JSON.parse(fs.readFileSync('db.json', 'utf8'));
  const posts = database.models.Post;
  const processedSources = new Set(posts.map((post) => post.source));
  for (const file of fs.readdirSync('source/_posts').filter((file) => file.endsWith('.md'))) {
    assert.ok(processedSources.has(`_posts/${file}`), `Article was not processed: ${file}`);
  }
  const routes = htmlFiles.map((file) => file.split(path.sep).join('/'));
  for (const post of posts) {
    assert.ok(routes.some((route) => route.endsWith(`/${post.slug}/index.html`)), `Article was not generated: ${post.source}`);
  }
  const homepage = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
  assert.ok(homepage.includes(config.url), 'Homepage URL does not match the platform.');
  for (const asset of ['css/custom.css', 'js/anzhiyu_wallpaper.js']) {
    assert.ok(fs.existsSync(path.join(output, asset)), `Missing asset: ${asset}`);
    const references = [...homepage.matchAll(/(?:src|href)="([^"]+)"/g)]
      .map((match) => match[1]).filter((url) => url.split('?')[0].endsWith(`/${asset}`));
    assert.deepEqual(references.map((url) => url.split('?')[0]), [`${config.root}${asset}`]);
  }
  assert.ok(homepage.includes('window.anzhiyuWallpaperConfig ='), 'Missing wallpaper configuration.');
  assert.ok(fs.existsSync(path.join(output, 'archives/index.html')), 'Missing archive page.');
  console.log(`${config.url}: checked ${posts.length} articles, ${htmlFiles.length} HTML pages, noindex rules, assets and wallpaper configuration.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
