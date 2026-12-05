import assert from 'node:assert/strict';
import { calculateOfferComparison } from '../loan-offer-comparison.js';
import fs from 'node:fs';

const offers = [
  { name: 'Bank A', annualRate: 18, fee: 5000 },
  { name: 'Bank B', annualRate: 20, fee: 3000 },
  { name: 'Bank C', annualRate: 22, fee: 0 }
];
const results = calculateOfferComparison({ principal: 100000, months: 36, offers });
assert.equal(results.length, 3);
assert.deepEqual(results.map(x => x.rank), [1, 2, 3]);
assert.ok(results[0].totalCashCost <= results[1].totalCashCost);
assert.ok(results[1].totalCashCost <= results[2].totalCashCost);
assert.ok(results.every(x => x.scheduledRepayment > 100000));
assert.ok(results.every(x => x.totalCashCost === x.scheduledRepayment + x.fee));

const zeroRate = calculateOfferComparison({
  principal: 12000, months: 12,
  offers: [{ name: 'A', annualRate: 0, fee: 0 }, { name: 'B', annualRate: 0, fee: 100 }, { name: 'C', annualRate: 0, fee: 200 }]
});
assert.equal(zeroRate[0].monthlyPayment, 1000);
assert.equal(zeroRate[0].totalInterest, 0);
assert.equal(zeroRate[0].totalCashCost, 12000);
assert.equal(zeroRate[1].totalCashCost, 12100);

assert.throws(() => calculateOfferComparison({ principal: 0, months: 12, offers }), /financed amount/);
assert.throws(() => calculateOfferComparison({ principal: 10000, months: 0, offers }), /repayment term/);
assert.throws(() => calculateOfferComparison({ principal: 10000, months: 12, offers: offers.slice(0, 2) }), /exactly three/);
assert.throws(() => calculateOfferComparison({
  principal: 10000, months: 12,
  offers: [{ name: 'A', annualRate: 101, fee: 0 }, offers[1], offers[2]]
}), /annual rate/);
assert.throws(() => calculateOfferComparison({
  principal: 10000, months: 12,
  offers: [{ name: 'A', annualRate: 10, fee: -1 }, offers[1], offers[2]]
}), /annual rate/);

const page = fs.readFileSync(new URL('../loan-emi-calculator.html', import.meta.url), 'utf8');
assert.match(page, /id="bank-offer-comparison"/);
assert.match(page, /Compare three bank loan offers side by side/);
assert.match(page, /How can I compare bank loan offers\?/);
assert.match(page, /loan-offer-comparison\.js/);
console.log('Three-bank loan offer comparison tests passed.');
