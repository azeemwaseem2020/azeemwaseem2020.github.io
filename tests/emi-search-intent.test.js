import fs from 'node:fs';
import assert from 'node:assert/strict';

const html = fs.readFileSync(new URL('../loan-emi-calculator.html', import.meta.url), 'utf8');
const title = html.match(/<title>(.*?)<\/title>/i)?.[1] ?? '';
const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] ?? '';

assert.match(title, /Pakistan EMI.*Loan Installment Calculator/i);
assert.match(description, /monthly loan installments in Pakistan/i);
assert.match(html, /<h1>Pakistan EMI.*Loan Installment Calculator/i);
assert.match(html, /personal-loan payment estimator/i);
assert.match(html, /PKR 50,000 loan/i);
assert.match(html, /PKR 2,353\.67 per month/i);
assert.match(html, /illustration rather than a bank quote/i);

const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
assert.equal(canonical, 'https://azeemwaseem2020.github.io/loan-emi-calculator.html');
assert.ok(title.length <= 65, `Title is too long: ${title.length} characters`);
assert.ok(description.length >= 120 && description.length <= 165,
  `Description length outside 120–165: ${description.length}`);

console.log('EMI search-intent regression checks passed.');
