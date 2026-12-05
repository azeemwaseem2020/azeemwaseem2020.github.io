export function calculateOfferComparison({ principal, months, offers }) {
  if (!Number.isFinite(principal) || principal <= 0 || principal > Number.MAX_SAFE_INTEGER) {
    throw new RangeError('Enter a financed amount above zero within safe numeric precision.');
  }
  if (!Number.isInteger(months) || months < 1 || months > 600) {
    throw new RangeError('Enter a repayment term from 1 to 600 whole months.');
  }
  if (!Array.isArray(offers) || offers.length !== 3) {
    throw new TypeError('Enter exactly three loan offers to compare.');
  }
  const results = offers.map((offer, index) => {
    const name = String(offer.name ?? '').trim();
    const annualRate = Number(offer.annualRate);
    const fee = Number(offer.fee);
    if (!name || name.length > 40 || !Number.isFinite(annualRate) ||
        annualRate < 0 || annualRate > 100 || !Number.isFinite(fee) ||
        fee < 0 || fee > Number.MAX_SAFE_INTEGER) {
      throw new RangeError('Check each offer name, annual rate (0–100%) and non-negative fee.');
    }
    const monthlyRate = annualRate / 1200;
    const growth = Math.pow(1 + monthlyRate, months);
    const monthlyPayment = monthlyRate === 0
      ? principal / months
      : principal * monthlyRate * growth / (growth - 1);
    const scheduledRepayment = monthlyPayment * months;
    const totalInterest = scheduledRepayment - principal;
    const totalCashCost = scheduledRepayment + fee;
    if (![monthlyPayment, scheduledRepayment, totalInterest, totalCashCost].every(Number.isFinite)) {
      throw new RangeError('These offer inputs are too large to calculate reliably.');
    }
    return { name, annualRate, fee, monthlyPayment, scheduledRepayment, totalInterest, totalCashCost, originalIndex: index };
  });
  return results.sort((a, b) =>
    a.totalCashCost - b.totalCashCost || a.monthlyPayment - b.monthlyPayment || a.originalIndex - b.originalIndex
  ).map((offer, index) => ({ ...offer, rank: index + 1 }));
}

if (typeof document !== 'undefined') {
  const byId = id => document.getElementById(id);
  const money = value => 'PKR ' + value.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const button = byId('compare-bank-offers');
  const output = byId('bank-offer-results');
  if (button && output) {
    button.addEventListener('click', () => {
      const principal = Number(byId('offer-principal').value);
      const months = Number(byId('offer-months').value);
      const offers = ['a', 'b', 'c'].map(key => ({
        name: byId('offer-' + key + '-name').value,
        annualRate: Number(byId('offer-' + key + '-rate').value),
        fee: Number(byId('offer-' + key + '-fee').value)
      }));
      try {
        const results = calculateOfferComparison({ principal, months, offers });
        output.replaceChildren();
        const winner = document.createElement('p');
        winner.textContent = 'Lowest estimated total cash cost: ' + results[0].name + ' (' + money(results[0].totalCashCost) + ', including one-time fees).';
        output.append(winner);
        const wrapper = document.createElement('div');
        wrapper.style.overflowX = 'auto';
        const table = document.createElement('table');
        const headings = ['Rank', 'Offer', 'Annual rate', 'Monthly EMI', 'Total interest', 'One-time fees', 'Total cash cost'];
        const thead = document.createElement('thead');
        const headRow = document.createElement('tr');
        headings.forEach(label => {
          const th = document.createElement('th'); th.scope = 'col'; th.textContent = label; headRow.append(th);
        });
        thead.append(headRow); table.append(thead);
        const tbody = document.createElement('tbody');
        results.forEach(offer => {
          const row = document.createElement('tr');
          [String(offer.rank), offer.name, offer.annualRate.toFixed(2) + '%', money(offer.monthlyPayment),
            money(offer.totalInterest), money(offer.fee), money(offer.totalCashCost)].forEach(value => {
            const cell = document.createElement('td'); cell.textContent = value; row.append(cell);
          });
          tbody.append(row);
        });
        table.append(tbody); wrapper.append(table); output.append(wrapper);
      } catch (error) {
        output.textContent = error instanceof Error ? error.message : 'Please check the loan offer inputs.';
      }
    });
  }
}
