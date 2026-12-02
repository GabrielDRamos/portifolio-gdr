// Generates sitemap.xml and robots.txt after `ng build`, from the pages that were actually prerendered.
// Drafts are never prerendered (see src/app/app.routes.server.ts), so they never reach the sitemap.
// Each URL is the page's own canonical, which is built from SITE_URL (src/app/core/config/site.config.ts).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = join(import.meta.dirname, '..', 'dist', 'frontend');
const BROWSER = join(DIST, 'browser');
const ROUTES_FILE = join(DIST, 'prerendered-routes.json');

function fail(message) {
  console.error(`generate-seo-files: ${message}`);
  process.exit(1);
}

function decodeEntities(value) {
  return value.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'");
}

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function attribute(tag, name) {
  const match = tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'));
  return match ? decodeEntities(match[1]) : null;
}

/** Canonical URL of a prerendered page, or null when it has none or is marked noindex. */
function indexableUrl(html) {
  const head = html.slice(0, html.indexOf('</head>'));
  const robots = (head.match(/<meta\b[^>]*>/gi) ?? []).find(
    (tag) => attribute(tag, 'name') === 'robots',
  );
  if (robots && /noindex/i.test(attribute(robots, 'content') ?? '')) {
    return null;
  }
  const canonical = (head.match(/<link\b[^>]*>/gi) ?? []).find(
    (tag) => attribute(tag, 'rel') === 'canonical',
  );
  return canonical ? attribute(canonical, 'href') : null;
}

if (!existsSync(ROUTES_FILE)) {
  fail(`${ROUTES_FILE} not found. Run "ng build" first (outputMode "static").`);
}

const routes = Object.keys(JSON.parse(readFileSync(ROUTES_FILE, 'utf8')).routes ?? {});
const urls = [];
for (const route of routes) {
  const file = join(BROWSER, ...route.split('/').filter(Boolean), 'index.html');
  const url = indexableUrl(readFileSync(file, 'utf8'));
  if (url) {
    urls.push(url);
  }
}

if (urls.length === 0) {
  fail('no indexable prerendered page found.');
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`),
  '</urlset>',
  '',
].join('\n');

const origin = new URL(urls[0]).origin;
const robots = ['User-agent: *', 'Allow: /', '', `Sitemap: ${origin}/sitemap.xml`, ''].join('\n');

writeFileSync(join(BROWSER, 'sitemap.xml'), sitemap);
writeFileSync(join(BROWSER, 'robots.txt'), robots);
console.log(
  `generate-seo-files: sitemap.xml (${urls.length} URLs) and robots.txt written to ${BROWSER}`,
);
