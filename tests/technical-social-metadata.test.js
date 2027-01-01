const fs = require('node:fs');
const assert = require('node:assert/strict');
const duplicateCleanupPages = ['faq.html','ideal-weight-calculator.html','kinematics-calculator.html','lens-formula-calculator.html','margin-calculator.html','photon-energy-calculator.html','potential-energy-calculator.html','resistance-calculator.html','work-calculator.html'];
const priorityPages = ['z-score-calculator.html','roi-calculator.html','apy-calculator.html','finance-charge-calculator.html','investment-calculator.html','protein-calculator.html','price-per-square-foot-calculator.html','cone-volume-calculator.html','percent-error-calculator.html','break-even-calculator.html','prime-number-calculator.html'];
function metaTags(html) { return [...html.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]); }
function attribute(tag, name) {
  const m = tag.match(new RegExp(name + '=["\\']([^"\\']*)["\\']', 'i'));
  return m ? m[1].trim() : '';
}
function count(html, key, attrName) { return metaTags(html).filter(tag => attribute(tag, attrName).toLowerCase() === key).length; }
for (const file of duplicateCleanupPages) {
  const html = fs.readFileSync(file, 'utf8');
  for (const [key, attrName] of [['og:image','property'],['twitter:card','name'],['twitter:image','name']]) {
    assert.ok(count(html, key, attrName) <= 1, file + ' has duplicate ' + key);
  }
}
for (const file of priorityPages) {
  const html = fs.readFileSync(file, 'utf8');
  for (const [key, attrName] of [['og:title','property'],['og:description','property'],['og:type','property'],['og:url','property'],['og:image','property'],['twitter:card','name'],['twitter:title','name'],['twitter:description','name'],['twitter:image','name']]) {
    assert.equal(count(html, key, attrName), 1, file + ' must have exactly one ' + key);
  }
}
for (const file of ['price-per-square-foot-calculator.html','cone-volume-calculator.html','prime-number-calculator.html']) {
  assert.equal(count(fs.readFileSync(file, 'utf8'), 'author', 'name'), 1, file + ' must have one author attribution');
}
console.log('Technical social metadata checks passed for 20 pages.');
