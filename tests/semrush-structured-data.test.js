import assert from 'node:assert/strict';
import fs from 'node:fs';

const pages = [
  'zakat-calculator.html','volume-calculator.html','tmr-feed-calculator.html','tmr-check-my-ration.html',
  'solar-panel-calculator.html','solar-load-calculator.html','solar-inverter-size-calculator.html','solar-battery-calculator.html',
  'salary-tax-on-50000.html','salary-tax-on-200000.html','salary-tax-on-100000.html','salary-calculator.html',
  'reducing-balance-vs-flat-rate-loan.html','psx-trade-journal-calculator.html','psx-stock-comparison-calculator.html',
  'psx-position-size-calculator.html','psx-portfolio-calculator.html','psx-drawdown-recovery-calculator.html',
  'psx-dividend-yield-calculator.html','psx-dividend-reinvestment-calculator.html','psx-capital-gains-tax-calculator.html',
  'psx-calculator.html','psx-calculator-urdu.html','psx-brokerage-commission-calculator.html','psx-average-price-calculator.html',
  'personal-loan-calculator.html','percentage-calculator.html','pakistan-salary-tax-calculator.html','loan-emi-calculator.html',
  'loan-affordability-calculator.html','home-loan-emi-pakistan.html','fertilizer-calculator.html','fertilizer-blend-calculator.html',
  'density-calculator.html','compound-interest-calculator.html','car-loan-emi-pakistan.html','binary-calculator.html',
  'average-calculator.html','area-calculator.html','air-conditioner-electricity-cost-calculator.html','adding-fractions-calculator.html',
  'acceleration-calculator.html'
];

function collectTypes(value, out = []) {
  if (Array.isArray(value)) value.forEach(item => collectTypes(item, out));
  else if (value && typeof value === 'object') {
    if (value['@type']) out.push(value['@type']);
    Object.values(value).forEach(item => collectTypes(item, out));
  }
  return out.flat();
}

for (const page of pages) {
  const html = fs.readFileSync(new URL('../' + page, import.meta.url), 'utf8');
  const blocks = [...html.matchAll(/<script type="application\\/ld\\+json">([\\s\\S]*?)<\\/script>/g)];
  assert.ok(blocks.length, page + ': JSON-LD should remain present');
  const schemas = blocks.map(([, raw]) => JSON.parse(raw));
  const types = collectTypes(schemas);
  assert.ok(types.includes('WebPage'), page + ': descriptive WebPage schema should replace the unsupported app snippet');
  assert.ok(!types.includes('SoftwareApplication'), page + ': unsupported SoftwareApplication markup remains');
  assert.ok(!types.includes('WebApplication'), page + ': unsupported WebApplication markup remains');
  for (const schema of schemas) {
    const nodes = Array.isArray(schema) ? schema : [schema];
    for (const node of nodes) {
      if (node && node['@type'] === 'WebPage') {
        for (const key of ['aggregateRating','review','applicationCategory','operatingSystem','isAccessibleForFree','offers']) {
          assert.ok(!(key in node), page + ': WebPage should not carry application-only or unverified review field ' + key);
        }
      }
    }
  }
}
console.log('Semrush structured-data cleanup checks passed for ' + pages.length + ' pages.');
