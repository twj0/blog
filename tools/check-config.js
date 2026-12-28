const assert = require('node:assert/strict');
const fs = require('node:fs');
const yaml = require('js-yaml');

try {
  const readConfig = (file) => yaml.load(fs.readFileSync(file, 'utf8'));
  const site = readConfig('_config.yml');
  const cloudflare = readConfig('_config.cloudflare.yml');
  const defaults = readConfig('themes/anzhiyu/_config.yml');
  const theme = readConfig('_config.anzhiyu.yml');
  assert.equal(site.theme, 'anzhiyu');
  assert.ok(site.title && site.author);
  for (const config of [site, { ...site, ...cloudflare }]) {
    const url = new URL(config.url);
    assert.ok(['http:', 'https:'].includes(url.protocol));
    assert.equal(`${url.pathname.replace(/\/$/, '')}/`, config.root);
  }
  assert.ok(defaults && theme && typeof theme === 'object');
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  for (const command of Object.values(packageJson.scripts)) {
    for (const match of command.matchAll(/node ([\w./-]+\.js)/g)) {
      assert.ok(fs.existsSync(match[1]), `Missing script: ${match[1]}`);
    }
  }
  const posts = fs.readdirSync('source/_posts').filter((file) => file.endsWith('.md'));
  for (const file of posts) {
    const content = fs.readFileSync(`source/_posts/${file}`, 'utf8');
    const match = /^(?:---\r?\n)?([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(content.trimStart());
    assert.ok(match, `Missing front matter: ${file}`);
    const post = yaml.load(match[1]);
    assert.ok(post && post.title && post.date, `Missing title or date: ${file}`);
  }
  console.log(`Configuration, command paths and ${posts.length} article headers checked.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
