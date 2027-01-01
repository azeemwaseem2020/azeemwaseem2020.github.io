const fs = require('node:fs');
const assert = require('node:assert/strict');

const duplicateCleanupPages = [
  'faq.html',
  'ideal-weight-calculator.html',
  'kinematics-calculator.html',
  'lens-formula-calculator.html',
  'margin-calculator.html',
  'photon-energy-calculator.html',
  'potential-energy-calculator.html',
  'resistance-calculator.html',
  'work-calculator.html'
];

const priorityPages = [
  'z-score-calculator.html',
  'roi-calculator.html',
  'apy-calculator.html',
  'finance-charge-calculator.html',
  'investment-calculator.html',
  'protein-calculator.html',
  'price-per-square-foot-calculator.html',
  'cone-volume-calculator.html',
  'percent-error-calculator.html',
  'break-even-calculator.html',
  'prime-number-calculator.html'
];

function tags(html) {
  return [...html.matchAll(/<meta\\b[^>]*>/gi)].map(match => match[0]);
}
function attr(tag, name) {
  const escaped = name.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&');
  const match = tag.match(new RegExp('\\\\b' + escaped + '\\\\s*=\\\\s*(?:"([^"]*)"|\\'([^\\']*)\\'|([^\\\\s>]+))', 'i'));
  return match ? (match[1] ?? match[2] ?? match[3] ?? '').trim() : '';
}
function countMeta(html, key, attribute) {
  return tags(html).filter(tag => attr(tag, attribute).toLowerCase() === key.toLowerCase()).length;
}

for (const file of duplicateCleanupPages) {
  const html = fs.readFileSync(file, 'utf8');
  for (const [key, attribute] of [
    ['og:image', 'property'],
    ['twitter:card', 'name'],
    ['twitter:image', 'name']
  ]) {
    assert.ok(countMeta(html, key, attribute) <= 1, file + ' has duplicate ' + key + ' tags');
  }
}

for (const file of priorityPages) {
  const html = fs.readFileSync(file, 'utf8');
  for (const [key, attribute] of [
    ['og:title', 'property'],
    ['og:description', 'property'],
    ['og:type', 'property'],
    ['og:url', 'property'],
    ['og:image', 'property'],
    ['twitter:card', 'name'],
    ['twitter:title', 'name'],
    ['twitter:description', 'name'],
    ['twitter:image', 'name']
  ]) {
    assert.equal(countMeta(html, key, attribute), 1, file + ' must have exactly one ' + key);
  }
}

for (const file of ['price-per-square-foot-calculator.html', 'cone-volume-calculator.html', 'prime-number-calculator.html']) {
  const html = fs.readFileSync(file, 'utf8');
  assert.equal(countMeta(html, 'author', 'name'), 1, file + ' must have one author attribution');
}

console.log('Technical social metadata checks passed for 20 pages.');
