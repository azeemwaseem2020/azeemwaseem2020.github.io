import assert from 'node:assert/strict';
import fs from 'node:fs';

const base = 'https://azeemwaseem2020.github.io/';
const maps = ['sitemap.xml', 'sitemap-pakistan-priority.xml'];

for (const name of maps) {
  const xml = fs.readFileSync(new URL('../' + name, import.meta.url), 'utf8');
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<urlset\b[\s\S]*<\/urlset>\s*$/);

  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => match[1]);
  assert.ok(entries.length > 0, name + ': sitemap must contain URL entries');
  assert.equal((xml.match(/<url>/g) ?? []).length, entries.length, name + ': every URL entry must close');

  const urls = entries.map((entry, index) => {
    const locs = [...entry.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
    assert.equal(locs.length, 1, name + ': entry ' + index + ' must contain exactly one loc');
    assert.ok(locs[0].startsWith(base), name + ': URL must use the canonical HTTPS host');
    assert.ok(!/\/index\.html(?:$|[?#])/.test(locs[0]), name + ': avoid index.html duplicate URLs');
    assert.ok(!/calcora-tool\.github\.io/.test(locs[0]), name + ': legacy host must not be listed');
    const dates = [...entry.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(match => match[1]);
    assert.ok(dates.length <= 1, name + ': at most one lastmod per URL');
    if (dates.length) {
      assert.match(dates[0], /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(!Number.isNaN(Date.parse(dates[0])), name + ': lastmod must be a valid date');
    }
    return locs[0];
  });
  assert.equal(new Set(urls).size, urls.length, name + ': duplicate URLs are not allowed');
}

const main = fs.readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8');
const priority = fs.readFileSync(new URL('../sitemap-pakistan-priority.xml', import.meta.url), 'utf8');
const homepage = '<loc>' + base + '</loc><lastmod>2026-12-05</lastmod>';
const fertilizerHub = '<loc>' + base + 'agriculture-fertilizer-hub.html</loc><lastmod>2026-12-05</lastmod>';
assert.ok(main.includes(homepage), 'homepage lastmod must reflect the 2026-12-05 homepage update');
assert.ok(main.includes(fertilizerHub), 'main sitemap must reflect the updated fertilizer hub');
assert.ok(priority.includes(fertilizerHub), 'Pakistan priority sitemap must reflect the updated fertilizer hub');

console.log('Sitemap integrity checks passed: canonical host, unique URLs, valid lastmod and recent page updates.');
