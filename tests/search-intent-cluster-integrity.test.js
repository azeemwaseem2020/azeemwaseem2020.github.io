import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = name => fs.readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const meta = (html, key, attr = 'name') => {
  const pattern = new RegExp('<meta\\s+' + attr + '="' + key + '"\\s+content="([^"]*)"', 'i');
  return html.match(pattern)?.[1] ?? '';
};
const canonical = html => html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1] ?? '';
const jsonLd = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)]
  .map(match => JSON.parse(match[1]));

// P1: the exact GSC query "solar load calculator" gets a clear page-level owner.
const solarLoad = read('solar-load-calculator.html');
assert.equal(canonical(solarLoad), 'https://azeemwaseem2020.github.io/solar-load-calculator.html');
assert.ok(solarLoad.includes('<title>Solar Load Calculator Pakistan | kWh, Panels &amp; Battery</title>'));
assert.ok(solarLoad.includes('<h1>Solar Load Calculator Pakistan'));
assert.ok(solarLoad.includes('Estimate a home solar system from monthly electricity use or an appliance-by-appliance load list.'));
const solarPage = jsonLd(solarLoad).find(item => item['@type'] === 'WebPage');
assert.ok(solarPage, 'solar load page keeps semantically appropriate WebPage schema');
assert.equal(solarPage?.name, 'Solar Load Calculator Pakistan | kWh, Panels & Battery');
assert.ok(!jsonLd(solarLoad).some(item => item['@type'] === 'SoftwareApplication' || item['@type'] === 'WebApplication'), 'no unsupported calculator app schema');

// P1/P5: broad Pakistan solar intent belongs to the hub; US guidance is clearly separated.
const solarHub = read('solar-calculator-hub.html');
assert.equal(canonical(solarHub), 'https://azeemwaseem2020.github.io/solar-calculator-hub.html');
const solarSchemas = jsonLd(solarHub);
const solarGraph = solarSchemas.find(item => Array.isArray(item['@graph']))?.['@graph'] ?? [];
const solarCollection = solarGraph.find(item => item['@type'] === 'CollectionPage');
const solarList = solarGraph.find(item => item['@type'] === 'ItemList');
assert.equal(solarCollection?.dateModified, '2026-12-05');
assert.equal(solarList?.itemListElement?.length, 5);
assert.ok(!solarList.itemListElement.some(item => /US Home Solar/i.test(item.name ?? '')),
  'US-specific guide must not be listed as part of the Pakistan core solar cluster');
assert.ok(solarHub.includes('id="international-solar-resources"'));
assert.ok(solarHub.includes('href="blog-home-solar-load-calculator-usa.html"'));
for (const path of ['solar-load-calculator.html', 'solar-panel-calculator.html', 'solar-battery-calculator.html', 'solar-inverter-size-calculator.html']) {
  assert.ok(solarHub.includes('href="' + path + '"'), 'Pakistan solar hub links to ' + path);
}

// P2: retain the specific fertilizer calculator and make hub social copy consistent.
const fertilizer = read('fertilizer-calculator.html');
assert.ok(fertilizer.includes('<title>Fertilizer Calculator Pakistan | Urea, DAP & NPK per Acre</title>'));
assert.equal(canonical(fertilizer), 'https://azeemwaseem2020.github.io/fertilizer-calculator.html');
const fertilizerHub = read('agriculture-fertilizer-hub.html');
assert.equal(canonical(fertilizerHub), 'https://azeemwaseem2020.github.io/agriculture-fertilizer-hub.html');
const fertilizerDescription = meta(fertilizerHub, 'description');
assert.ok(fertilizerDescription.length >= 100 && fertilizerDescription.length <= 170);
assert.equal(meta(fertilizerHub, 'og:description', 'property'), fertilizerDescription);
assert.equal(meta(fertilizerHub, 'twitter:description'), fertilizerDescription);

// P3: keep the EMI head term at the start of the title and match all snippet variants.
const emi = read('loan-emi-calculator.html');
assert.ok(emi.includes('<title>Loan EMI Calculator Pakistan | Monthly Installment &amp; Markup</title>'));
const emiDescription = meta(emi, 'description');
assert.ok(emiDescription.includes('Pakistan loan EMI in PKR'));
assert.equal(meta(emi, 'og:description', 'property'), emiDescription);
assert.equal(meta(emi, 'twitter:description'), emiDescription);
assert.ok(emi.includes('PKR 50,000 loan'));
assert.ok(emi.includes('PKR 2,353.67 per month'));

// P4/P5: preserve the page already producing the strongest calculator clicks.
const psx = read('psx-calculator.html');
assert.equal(canonical(psx), 'https://azeemwaseem2020.github.io/psx-calculator.html');
assert.ok(psx.includes('<title>PSX Profit Calculator Pakistan | Calcora</title>'));
assert.ok(psx.includes('<h1>PSX Profit Calculator Pakistan'));
const home = read('index.html');
assert.ok(home.includes('<title>Free Online Calculators Pakistan | Calcora</title>'));
assert.ok(home.includes('Solar Planning Pakistan'));
assert.ok(home.includes('href="solar-calculator-hub.html"'));
assert.ok(home.includes('href="solar-load-calculator.html"'));
assert.ok(home.includes('href="agriculture-fertilizer-hub.html"'));
assert.ok(home.includes('href="fertilizer-calculator.html"'));

// P6: old nested URLs must remain noindex stubs pointing at the current canonical paths.
const legacy = [
  ['calcora-tool.github.io/index.html', 'https://azeemwaseem2020.github.io/'],
  ['calcora-tool.github.io/about.html', 'https://azeemwaseem2020.github.io/about.html'],
  ['calcora-tool.github.io/psx-investor-calculator-hub.html', 'https://azeemwaseem2020.github.io/psx-investor-calculator-hub.html'],
  ['calcora-tool.github.io/finance-calculator-hub.html', 'https://azeemwaseem2020.github.io/finance-calculator-hub.html'],
  ['calcora-tool.github.io/math-calculator-hub.html', 'https://azeemwaseem2020.github.io/math-calculator-hub.html'],
  ['calcora-tool.github.io/density-calculator.html', 'https://azeemwaseem2020.github.io/density-calculator.html'],
  ['calcora-tool.github.io/resources.html', 'https://azeemwaseem2020.github.io/resources.html']
];
for (const [path, target] of legacy) {
  const page = read(path);
  assert.ok(page.includes('<meta name="robots" content="noindex,follow">'), path + ' must be noindex');
  assert.equal(canonical(page), target, path + ' must point to the root canonical URL');
  assert.ok(page.includes('<meta http-equiv="refresh" content="0;url='), path + ' must send visitors to the current URL');
}

for (const mapName of ['sitemap.xml', 'sitemap-pakistan-priority.xml']) {
  const map = read(mapName);
  for (const url of [
    'https://azeemwaseem2020.github.io/solar-calculator-hub.html',
    'https://azeemwaseem2020.github.io/solar-load-calculator.html',
    'https://azeemwaseem2020.github.io/agriculture-fertilizer-hub.html'
  ]) assert.ok(map.includes('<loc>' + url + '</loc>'), mapName + ' must include ' + url);
  assert.ok(!map.includes('/calcora-tool.github.io/'), mapName + ' must exclude legacy nested URLs');
}
assert.ok(read('sitemap.xml').includes('<loc>https://azeemwaseem2020.github.io/solar-calculator-hub.html</loc><lastmod>2026-12-05</lastmod>'));
// The solar-load page was updated on 2026-12-27; keep this regression aligned with its sitemap date.
assert.ok(read('sitemap.xml').includes('<loc>https://azeemwaseem2020.github.io/solar-load-calculator.html</loc><lastmod>2027-01-02</lastmod>'));

const keywordMap = read('SEO-KEYWORD-MAP-2026.md');
for (const phrase of [
  '| Solar hub | /solar-calculator-hub.html | solar calculator Pakistan |',
  '| Solar load | /solar-load-calculator.html | solar load calculator Pakistan |',
  '| Solar panels | /solar-panel-calculator.html | solar panel calculator Pakistan |',
  '| Fertilizer | /fertilizer-calculator.html | fertilizer calculator Pakistan |'
]) assert.ok(keywordMap.includes(phrase), 'Keyword map missing intent owner: ' + phrase);

console.log('P1-P7 search-intent, metadata, hub, sitemap and legacy-canonical checks passed.');
