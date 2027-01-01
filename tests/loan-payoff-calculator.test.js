import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync('loan-payoff-calculator.html', 'utf8');
assert.match(html, /<title>Loan Payoff Calculator \| Extra Payments & Interest Saved \| Calcora<\/title>/);
assert.match(html, /<meta name="author" content="Abdul Qadir">/);
assert.match(html, /<meta name="robots" content="index,follow/);
assert.match(html, /id="payoff-extra"/);
assert.match(html, /id="payoff-result"/);
assert.doesNotMatch(html, /Search intent and related calculations|Related search terms|Calcora Editorial Team/);
assert.match(html, /"dateModified":"2027-01-01"/);
const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
assert.ok(sitemap.includes('<loc>https://azeemwaseem2020.github.io/loan-payoff-calculator.html</loc><lastmod>2027-01-01</lastmod>'));
assert.match(html, /<link rel="canonical" href="https:\/\/azeemwaseem2020\.github\.io\/loan-payoff-calculator\.html">/);

const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(inlineScripts.length, 1, 'one calculator runtime script');
const elements = {
  'payoff-form': { addEventListener(type, callback) { this.submit = callback; } },
  'payoff-balance': { value: '10000' },
  'payoff-rate': { value: '8' },
  'payoff-payment': { value: '250' },
  'payoff-extra': { value: '50' },
  'payoff-error': { hidden: true, textContent: '' },
  'payoff-result': { innerHTML: '' }
};
const document = { getElementById(id) { return elements[id]; } };
class FakeEvent { constructor(type) { this.type = type; } preventDefault() {} }
vm.runInNewContext(inlineScripts[0][1], { document, Event: FakeEvent, Intl, Number, Math });
assert.match(elements['payoff-result'].innerHTML, /47 months/);
assert.match(elements['payoff-result'].innerHTML, /38 months/);
assert.match(elements['payoff-result'].innerHTML, /322\.77/);
assert.equal(elements['payoff-error'].hidden, true);

elements['payoff-payment'].value = '10';
elements['payoff-extra'].value = '0';
elements['payoff-form'].submit({ preventDefault() {} });
assert.equal(elements['payoff-error'].hidden, false);
assert.match(elements['payoff-error'].textContent, /greater than the monthly interest/);

console.log('Loan payoff calculator regression tests: PASS (extra-payment comparison, worked example and validation).');
