import fs from 'node:fs';
import assert from 'node:assert/strict';

const html = fs.readFileSync(new URL('../loan-emi-calculator.html', import.meta.url), 'utf8');
const title = html.match(/<title>(.*?)<\/title>/i)?.[1] ?? '';
const description = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] ?? '';

assert.equal(title, 'Loan EMI Calculator Pakistan | Monthly Installment &amp; Markup');
assert.match(description, /loan EMI in Pakistan in PKR/i);
assert.match(html, /<h1>EMI Calculator Pakistan — Monthly Installment &amp; Interest<\/h1>/i);
assert.match(html, /loan repayment calculator/i);
assert.match(html, /PKR 50,000 loan/i);
assert.match(html, /PKR 2,353\.67 per month/i);
assert.match(html, /illustration rather than a bank quote/i);

const canonical = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
assert.equal(canonical, 'https://azeemwaseem2020.github.io/loan-emi-calculator.html');
assert.ok(title.replace(/&amp;/g, '&').length <= 65, `Title is too long: ${title.length} characters`);
assert.ok(description.length >= 120 && description.length <= 165,
  `Description length outside 120–165: ${description.length}`);

assert.match(html, /property=\"og:description\" content=\"Calculate your loan EMI in Pakistan in PKR/);
assert.match(html, /name=\"twitter:description\" content=\"Calculate your loan EMI in Pakistan in PKR/);
assert.ok(html.indexOf('<p class="quick-answer">') < html.indexOf('<section class="calculator-card">'), 'EMI quick answer should appear before the calculator');
assert.ok(html.indexOf('<section class="calculator-card">') < html.indexOf('<section class="page-trust"'), 'EMI calculator should appear before trust details');
assert.match(html, /PKR 2,224\.44/);
assert.match(html, /آسان اردو/);
console.log('EMI search-intent regression checks passed.');
