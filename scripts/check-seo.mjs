import assert from 'node:assert/strict';
import { readFile, access, readdir } from 'node:fs/promises';
import { resolve, relative } from 'node:path';

const origin = 'https://dun4ev.com';
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
assert.equal(new Set(urls).size, urls.length, 'Sitemap contains duplicate URLs.');
assert.ok(urls.includes(`${origin}/`) && urls.includes(`${origin}/ru/`), 'Both home-page languages must be in the sitemap.');
for (const path of ['/demos/ostatak/', '/demos/vila-tihora/', '/spatial-demo/']) {
  assert.ok(urls.includes(`${origin}${path}`), `${path}: public demo must be in the sitemap.`);
}
const calendar = JSON.parse(await readFile('dist/data/github-contributions.json', 'utf8'));
const titles = new Set();
const descriptions = new Set();
let internalLinks = 0;
let images = 0;
const attributes = (tag) => Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/gs)].map((match) => [match[1].toLowerCase(), match[3]]));
const htmlPath = (url) => resolve('dist', `.${new URL(url).pathname}`, 'index.html');
const incomingLinks = new Set();

// Check the whole output, including pages accidentally omitted from the sitemap.
const outputHtmlFiles = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map((entry) => {
    const filename = resolve(directory, entry.name);
    return entry.isDirectory() ? outputHtmlFiles(filename) : entry.name.endsWith('.html') ? [filename] : [];
  }))).flat();
};
for (const filename of await outputHtmlFiles(resolve('dist'))) {
  const path = '/' + relative(resolve('dist'), filename).replaceAll('\\', '/').replace(/index\.html$/, '');
  const html = await readFile(filename, 'utf8');
  const noindex = [...html.matchAll(/<meta\b[^>]*>/gi)].map((match) => attributes(match[0]))
    .some((meta) => /^(?:robots|googlebot|bingbot)$/i.test(meta.name || '') && /\bnoindex\b/i.test(meta.content || ''));
  const isUtility = path.endsWith('/404.html') || /^\/(?:ru\/)?labs\/$/.test(path);
  if (isUtility) assert.ok(noindex, `${path}: utility page must stay out of the index.`);
  else {
    assert.ok(!noindex, `${path}: public content must not be hidden by noindex.`);
    assert.ok(urls.includes(`${origin}${path}`), `${path}: public HTML missing from the sitemap.`);
  }
}

for (const url of urls) {
  const html = await readFile(htmlPath(url), 'utf8');
  const path = new URL(url).pathname;
  const meta = [...html.matchAll(/<meta\b[^>]*>/gi)].map((match) => attributes(match[0]));
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map((match) => attributes(match[0]));
  const canonical = links.filter((link) => link.rel === 'canonical');
  assert.equal(canonical.length, 1, `${path}: exactly one canonical required.`);
  assert.equal(canonical[0].href, url, `${path}: canonical must match the sitemap URL.`);
  const description = meta.filter((item) => item.name === 'description');
  assert.equal(description.length, 1, `${path}: exactly one meta description required.`);
  assert.ok(description[0].content?.length > 30, `${path}: description too short.`);
  assert.ok(!descriptions.has(description[0].content), `${path}: duplicate description.`);
  descriptions.add(description[0].content);
  assert.ok(!meta.some((item) => /\bnoindex\b/i.test(item.content || '') && /^(?:robots|googlebot|bingbot)$/i.test(item.name || '')), `${path}: indexable page has noindex.`);
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
  assert.ok(title && !titles.has(title), `${path}: missing or duplicate title.`);
  titles.add(title);
  assert.equal([...html.matchAll(/<h1\b/gi)].length, 1, `${path}: exactly one H1 required.`);
  assert.ok(!html.includes('cdn.tailwindcss.com'), `${path}: runtime Tailwind must not load.`);

  if (/^\/(?:ru\/)?(?:projects\/|articles\/|knowledge-base\/)?$/.test(path)) {
    const language = path.startsWith('/ru/') ? 'ru' : 'en';
    assert.ok(html.includes(`lang="${language}"`), `${path}: wrong document language.`);
    assert.ok(html.includes('data-prerendered="true"'), `${path}: missing pre-rendered HTML.`);
    assert.ok(html.includes(language === 'ru' ? 'Андрей' : 'Andrej'), `${path}: missing localized content.`);
    assert.ok(html.includes(language === 'ru' ? 'Главная' : 'Home'), `${path}: missing navigation.`);
    for (const alternateLanguage of ['en', 'ru', 'x-default']) {
      const alternate = links.find((link) => link.hreflang === alternateLanguage);
      assert.ok(alternate && urls.includes(alternate.href), `${path}: invalid ${alternateLanguage} alternate.`);
    }
  }

  // Project Brain's lightweight preview and full presentation must match the page language.
  if (['/', '/ru/', '/projects/', '/ru/projects/'].includes(path)) {
    const language = path.startsWith('/ru/') ? 'ru' : 'en';
    const preview = '/videos/project-brain/project-brain-card-loop.mp4';
    const fullVideo = `/videos/project-brain/project-brain-${language}.mp4`;
    const videoTags = [...html.matchAll(/<video\b[^>]*>/gi)].map((match) => attributes(match[0]));
    assert.ok(videoTags.some((video) => video.src === preview && video.preload === 'none'), `${path}: missing lightweight video preview.`);
    assert.ok([...html.matchAll(/<a\b[^>]*>/gi)].map((match) => attributes(match[0])).some((link) => link.href === fullVideo), `${path}: missing localized video link.`);
    assert.ok(!videoTags.some((video) => video.src === fullVideo), `${path}: full video must load only after opening.`);
    await access(resolve('dist', `.${preview}`));
    await access(resolve('dist', `.${fullVideo}`));
  }

  if (path === '/' || path === '/ru/') {
    const times = [...html.matchAll(/<time\b[^>]*>/gi)].map((match) => attributes(match[0]).datetime);
    assert.ok(calendar.generatedAt && times.includes(calendar.generatedAt), `${path}: pre-rendered calendar must match the published snapshot.`);
  }

  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    const data = JSON.parse(match[1]);
    assert.equal(data['@context'], 'https://schema.org', `${path}: invalid structured data context.`);
    assert.ok(!JSON.stringify(data).includes('FAQPage'), `${path}: FAQ rich results are no longer used.`);
  }
  for (const match of html.matchAll(/<a\b[^>]*>/gi)) {
    const { href } = attributes(match[0]);
    assert.notEqual(href, '#', `${path}: empty link target.`);
    if (!href || /^(?:mailto:|tel:|https?:\/\/(?!dun4ev\.com(?:\/|$)))/.test(href)) continue;
    const target = new URL(href, url);
    if (target.origin !== origin) continue;
    const canonicalTarget = target.pathname.replace(/\/index\.html$/, '/');
    if (canonicalTarget !== path) incomingLinks.add(`${origin}${canonicalTarget}`);
    const filename = /\.[^/]+$/.test(target.pathname) ? resolve('dist', `.${target.pathname}`) : htmlPath(target);
    await access(filename).catch(() => { throw new Error(`${path}: broken internal link ${href}`); });
    if (target.hash && filename.endsWith('.html')) {
      const targetHtml = await readFile(filename, 'utf8');
      assert.ok(targetHtml.includes(`id="${target.hash.slice(1)}"`) || targetHtml.includes(`id='${target.hash.slice(1)}'`), `${path}: missing fragment ${href}`);
    }
    internalLinks++;
  }
  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    const image = attributes(match[0]);
    assert.ok('alt' in image, `${path}: image has no alt attribute.`);
    if (image.src?.startsWith('/')) await access(resolve('dist', `.${image.src}`));
    images++;
  }
}
for (const url of urls) {
  if (url !== `${origin}/`) assert.ok(incomingLinks.has(url), `${url}: no incoming link from another indexable page.`);
}
const spatial = await readFile(htmlPath(`${origin}/spatial-demo/`), 'utf8');
for (const section of ['Engineering experience', 'Selected work', '/projects/', '/articles/', '/knowledge-base/']) {
  assert.ok(spatial.includes(section), `Spatial demo: initial HTML must include ${section}.`);
}
assert.ok([...spatial.matchAll(/<article\b/gi)].length >= 10, 'Spatial demo: experience and project cards must be readable without JavaScript.');
const robots = await readFile('dist/robots.txt', 'utf8');
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
assert.ok(!/Disallow:\s*\//.test(robots), 'Googlebot must be allowed to crawl public content.');
const notFound = await readFile('dist/404.html', 'utf8');
assert.ok(!notFound.includes('window.location'), 'Unknown URLs must not redirect to the home page.');
assert.ok(notFound.includes('noindex,follow'));
const ostatak = await readFile('dist/demos/ostatak/index.html', 'utf8');
assert.ok(!ostatak.includes('cloud.umami.is/script.js'), 'Ostatak must not load the Umami tracker.');
assert.match(ostatak, /<div id="content">\s*<section\b/, 'Ostatak must include an initial HTML description, not an empty app shell.');
console.log(`SEO checks passed: ${urls.length} pages, ${internalLinks} internal links and ${images} images; metadata, languages, sitemap and 404 behavior verified.`);
