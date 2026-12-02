import assert from 'node:assert/strict';
import fs from 'node:fs';

const page = fs.readFileSync(new URL('../solar-panel-calculator.html', import.meta.url), 'utf8');

const solarHub = fs.readFileSync(new URL('../solar-calculator-hub.html', import.meta.url), 'utf8');
const solarHubTitleStart = solarHub.indexOf("<title>");
const solarHubTitleEnd = solarHub.indexOf("</title>");
const solarHubTitle = solarHubTitleStart >= 0 && solarHubTitleEnd > solarHubTitleStart ? solarHub.slice(solarHubTitleStart + 7, solarHubTitleEnd) : "";
assert.ok(solarHubTitle.length <= 60, 'solar hub title stays within the search snippet target');
assert.ok(solarHubTitle.includes('Load, Panels, Battery & Inverter'), 'solar hub title retains the full system-planning topic');

const schemas = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, raw]) => JSON.parse(raw));

assert.ok(page.includes('<title>Solar Panel Calculator Pakistan | Panel Count | Calcora</title>'));
assert.ok(page.includes('name="description" content="Estimate solar panel count and daily kWh for a Pakistan home'));
assert.ok(page.includes('<h1>Solar Panel Calculator Pakistan — Panel Count & Daily Energy Output</h1>'));
assert.ok(page.includes('name="twitter:title" content="Solar Panel Calculator Pakistan | Panel Count | Calcora"'));
assert.ok(page.includes('name="twitter:description" content="Estimate solar panel count and daily kWh for a Pakistan home'));
const app = schemas.find(schema => schema['@type'] === 'SoftwareApplication');
assert.equal(app?.name, 'Solar Panel Calculator Pakistan | Panel Count | Calcora');

const faq = schemas.find(schema => schema['@type'] === 'FAQPage');

assert.ok(faq, 'solar panel FAQPage schema exists');
assert.ok(page.includes('id="550w-panel-daily-output"'));
assert.ok(page.includes('How much electricity does a 550 W solar panel generate per day?'));
assert.ok(page.includes('<td>1.76 kWh/day</td><td>52.8 kWh</td>'));
assert.ok(page.includes('<td>2.20 kWh/day</td><td>66.0 kWh</td>'));
assert.ok(page.includes('<td>2.64 kWh/day</td><td>79.2 kWh</td>'));
const question = 'How many units does a 550 W solar panel generate per day?';
assert.ok(page.includes(question));
assert.ok(faq.mainEntity.some(item => item.name === question), 'visible production FAQ is represented in FAQPage schema');
assert.ok(page.includes('Last updated: 2 December 2026'));
assert.ok(page.includes('article:modified_time" content="2026-12-02"'));

assert.ok(Math.abs(0.55 * 4 * 0.8 - 1.76) < 1e-10);
assert.ok(Math.abs(0.55 * 5 * 0.8 - 2.2) < 1e-10);
assert.ok(Math.abs(0.55 * 6 * 0.8 - 2.64) < 1e-10);
assert.ok(Math.abs(2.2 * 30 - 66) < 1e-10);

const sitemap = fs.readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8');
assert.ok(sitemap.includes('<loc>https://azeemwaseem2020.github.io/solar-panel-calculator.html</loc><lastmod>2026-12-02</lastmod>'));

assert.ok(page.includes('href="solar-inverter-size-calculator.html">Solar Inverter Size Calculator</a>'), 'solar panel page links to inverter sizing');
const calculators = fs.readFileSync(new URL('../calculators.html', import.meta.url), 'utf8');
assert.ok(calculators.includes('href="solar-inverter-size-calculator.html"'), 'calculator library exposes inverter sizing');
const categories = fs.readFileSync(new URL('../categories.html', import.meta.url), 'utf8');
assert.ok(categories.includes('href="solar-inverter-size-calculator.html"'), 'solar category exposes inverter sizing');
const prioritySitemap = fs.readFileSync(new URL('../sitemap-pakistan-priority.xml', import.meta.url), 'utf8');
assert.ok(prioritySitemap.includes('https://azeemwaseem2020.github.io/solar-battery-calculator.html'), 'priority sitemap includes solar battery calculator');
assert.ok(prioritySitemap.includes('https://azeemwaseem2020.github.io/solar-inverter-size-calculator.html'), 'priority sitemap includes solar inverter calculator');

console.log('Solar panel 550 W generation examples and FAQ checks passed.');
