import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const pages = ['psx-calculator.html','psx-brokerage-commission-calculator.html','psx-portfolio-calculator.html','psx-average-price-calculator.html','psx-position-size-calculator.html','psx-dividend-reinvestment-calculator.html','psx-capital-gains-tax-calculator.html','psx-dividend-yield-calculator.html','psx-drawdown-recovery-calculator.html','psx-investor-calculator-hub.html','psx-calculator-urdu.html'];
const sitemap = fs.readFileSync(new URL('sitemap.xml', root), 'utf8');

for (const file of pages) {
  const html = fs.readFileSync(new URL(file, root), 'utf8');
  const canonical = 'https://azeemwaseem2020.github.io/' + file;
  const title = (html.match(/<title>([^<]+)<\/title>/i) || ['', ''])[1];
  const description = (html.match(/<meta\s+name=['"]description['"]\s+content=['"]([^'"]+)/i) || ['', ''])[1];
  assert(title.length >= 25 && title.length <= 75, file + ': title length');
  assert(description.length >= 80 && description.length <= 180, file + ': description length');
  assert.equal((html.match(/<h1\b/gi) || []).length, 1, file + ': exactly one H1');
  assert.equal((html.match(/rel=['"]canonical['"]/gi) || []).length, 1, file + ': exactly one canonical');
  assert.ok(html.includes(canonical), file + ': canonical URL missing');
  assert.doesNotMatch(html, /<meta[^>]+name=['"]robots['"][^>]+content=['"][^'"]*noindex/i);
  assert.match(html, /Abdul Qadir/i);
  assert.match(html, /BreadcrumbList/);
  assert.ok(sitemap.includes(canonical), file + ': missing from sitemap');
}

const hub = fs.readFileSync(new URL('psx-investor-calculator-hub.html', root), 'utf8');
const jsonLdScripts = [...hub.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
const parsedSchemas = jsonLdScripts.map(([, json]) => JSON.parse(json));
const collection = parsedSchemas.find(schema => schema['@type'] === 'CollectionPage');
assert.ok(collection, 'PSX hub: CollectionPage JSON-LD missing');
assert.equal(collection.mainEntity.numberOfItems, collection.mainEntity.itemListElement.length, 'PSX hub: ItemList count must match entries');
assert.equal(collection.mainEntity.itemListElement.length, 9, 'PSX hub: expected nine specific PSX calculators');
for (const item of collection.mainEntity.itemListElement) {
  const file = new URL(item.url).pathname.split('/').pop();
  assert.ok(hub.includes('href="' + file + '"'), 'PSX hub: structured-data item must be linked on page: ' + file);
  assert.ok(sitemap.includes(item.url), 'PSX hub: structured-data item missing from sitemap: ' + file);
}
assert.ok(collection.mainEntity.itemListElement.some(item => item.url.endsWith('/psx-brokerage-commission-calculator.html')), 'PSX hub: brokerage calculator missing from structured data');
assert.ok(collection.mainEntity.itemListElement.some(item => item.url.endsWith('/psx-drawdown-recovery-calculator.html')), 'PSX hub: drawdown calculator missing from structured data');

const drawdownPage = fs.readFileSync(new URL('psx-drawdown-recovery-calculator.html', root), 'utf8');
assert.match(drawdownPage, /id="peakPrice"/, 'PSX drawdown: reference peak input missing');
assert.match(drawdownPage, /id="currentPrice"/, 'PSX drawdown: scenario price input missing');
assert.match(drawdownPage, /recovery=\(peak\/current-1\)\*100/, 'PSX drawdown: recovery percentage formula missing');
assert.match(drawdownPage, /Further downside stress scenarios/, 'PSX drawdown: stress scenario table missing');
assert.match(drawdownPage, /not a forecast or probability estimate/, 'PSX drawdown: scenario disclaimer missing');
const drawdownSchemas = [...drawdownPage.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map(([, json]) => JSON.parse(json));
assert.ok(drawdownSchemas.some(schema => schema['@type'] === 'SoftwareApplication'), 'PSX drawdown: SoftwareApplication schema missing');
const drawdownScripts = [...drawdownPage.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(([, script]) => script.trim()).filter(Boolean);
assert.doesNotThrow(() => new vm.Script(drawdownScripts[drawdownScripts.length - 1]), 'PSX drawdown: calculator JavaScript must parse');

const profitPage = fs.readFileSync(new URL('psx-calculator.html', root), 'utf8');
assert.ok(profitPage.includes('<title>PSX Profit Calculator Pakistan | Calcora</title>'), 'PSX profit page: concise title should preserve the primary profit intent');
assert.ok(profitPage.includes('<h1>PSX Profit Calculator Pakistan — Net Profit, Loss & Break-Even</h1>'), 'PSX profit page: H1 should preserve the primary profit intent');
assert.ok(profitPage.includes('https://www.nccpl.com.pk/cgt'), 'PSX profit page: official NCCPL CGT reference missing');
assert.equal((profitPage.match(/property=['"]og:image:alt['"]/gi) || []).length, 1, 'PSX profit page: Open Graph image alt should not be duplicated');
assert.ok(profitPage.includes('"name":"PSX Profit Calculator Pakistan — Net Profit, Loss & Break-Even"'), 'PSX profit page: WebApplication name should match the page purpose');
assert.ok(profitPage.includes('does not automatically transfer its result'), 'PSX profit page: fee estimator separation must be disclosed near break-even summary');
assert.ok(profitPage.includes('Last updated: October 19, 2026'), 'PSX profit page: page information date should reflect the current revision');
assert.ok(profitPage.includes('Calculation checks: Calcora regression tests'), 'PSX profit page: validation wording should describe internal regression tests accurately');
assert.doesNotMatch(profitPage, /Reviewed for calculation logic by Calcora/, 'PSX profit page: avoid ambiguous self-review wording');
assert.match(profitPage, /<strong>Page information:<\/strong>[\s\S]*?Last updated: October 19, 2026<\/p>/, 'PSX profit page: page-information block should contain the current revision date');
assert.match(profitPage, /<meta property="article:modified_time" content="2026-11-19">/, 'PSX profit page: article modified time should match the revision');
assert.match(profitPage, /id="next-psx-tool"/, 'PSX profit page: consolidated intent-led PSX navigation missing');
assert.match(profitPage, /href="psx-dividend-yield-calculator\.html"/, 'PSX profit page: dividend yield internal link missing');
assert.match(profitPage, /href="psx-capital-gains-tax-calculator\.html"/, 'PSX profit page: dedicated CGT tool link missing');
assert.equal((profitPage.match(/<h2>Related PSX Calculators<\/h2>/gi) || []).length, 0, 'PSX profit page: duplicate related-calculator section remains');
assert.equal((profitPage.match(/id="next-psx-tool"/g) || []).length, 1, 'PSX profit page: next-tool navigation should appear once');

const brokerage = fs.readFileSync(new URL('psx-brokerage-commission-calculator.html', root), 'utf8');
assert.ok(brokerage.includes('https://www.psx.com.pk/psx/resources-and-tools/investors/investor-awareness-guide'), 'Brokerage page: official PSX tariff reference missing');
assert.ok(brokerage.includes('https://www.secp.gov.pk/licensing/capital-markets/agents-and-brokers/'), 'Brokerage page: official SECP broker reference missing');
assert.ok(brokerage.includes('Math.max(v.buyValue*v.buyRate/100,v.buyMin)'), 'Brokerage page: buy-side minimum commission formula missing');
assert.ok(brokerage.includes('pctCandidate*v.sellRate/100>=v.sellMin'), 'Brokerage page: percentage commission break-even branch missing');
assert.ok(brokerage.includes('minCandidate*v.sellRate/100<=v.sellMin'), 'Brokerage page: minimum commission break-even branch missing');

const cgt = fs.readFileSync(new URL('psx-capital-gains-tax-calculator.html', root), 'utf8');
assert.ok(cgt.includes('https://www.nccpl.com.pk/cgt'), 'CGT page: official NCCPL CGT reference missing');
assert.ok(cgt.includes('https://www.fbr.gov.pk/Categ/Income-Tax-Ordinance/326/1000'), 'CGT page: official FBR ordinance reference missing');

const averagePage = fs.readFileSync(new URL('psx-average-price-calculator.html', root), 'utf8');
assert.equal((averagePage.match(/<meta name=['"]author['"]/gi) || []).length, 1, 'Average-price page: author metadata must not be duplicated');
assert.equal((averagePage.match(/property=['"]og:image['"]/gi) || []).length, 1, 'Average-price page: one Open Graph image should be defined');
assert.match(averagePage, /<meta name="twitter:card" content="summary_large_image">/, 'Average-price page: large social preview metadata missing');
assert.doesNotMatch(averagePage, /id="average-cost-use-cases"|id="expert-validation-layer"|id="average-cost-evidence"|id="average-source-check"/, 'Average-price page: redundant legacy sections remain');
assert.match(averagePage, /id="choose-next-psx-calculation"/, 'Average-price page: intent-based next-step section missing');
assert.match(averagePage, /href="psx-dividend-reinvestment-calculator\.html"/, 'Average-price page: dividend-reinvestment internal link missing');
assert.doesNotMatch(averagePage, /"@type":"SoftwareApplication","name":"PSX Average Price Calculator"/, 'Average-price page: duplicate application schema remains');

const reinvestmentPage = fs.readFileSync(new URL('psx-dividend-reinvestment-calculator.html', root), 'utf8');
assert.match(reinvestmentPage, /id="reinvestment-scenario-guide"/, 'Dividend reinvestment page: unique practical scenario guide missing');
assert.ok(reinvestmentPage.includes('PKR 4,500 remains to reinvest'), 'Dividend reinvestment page: net-dividend worked example missing');
assert.ok(reinvestmentPage.includes('not a statement of the current tax rate'), 'Dividend reinvestment page: example tax assumption must be clearly labelled');
assert.ok(reinvestmentPage.includes('The model allows fractional shares'), 'Dividend reinvestment page: fractional-share assumption must be disclosed');
assert.doesNotMatch(reinvestmentPage, /What this PSX dividend reinvestment model covers|A simple way to think about reinvesting dividends|Why reinvestment can matter/, 'Dividend reinvestment page: repetitive legacy guide copy remains');
assert.equal((reinvestmentPage.match(/Related Calcora tools/g) || []).length, 0, 'Dividend reinvestment page: duplicate generic related-tools block remains');

const yieldPage = fs.readFileSync(new URL('psx-dividend-yield-calculator.html', root), 'utf8');
assert.ok(yieldPage.includes('https://www.psx.com.pk/psx/resources-and-tools/investors/guide-to-investors'), 'Dividend yield page: official PSX reference missing');
assert.equal((yieldPage.match(/name=['"]twitter:card['"]/gi) || []).length, 1, 'Dividend yield page: Twitter card metadata must not be duplicated');
assert.equal((yieldPage.match(/name=['"]twitter:image['"]/gi) || []).length, 1, 'Dividend yield page: Twitter image metadata must not be duplicated');
assert.match(yieldPage, /Dividend per share for the selected period/, 'Dividend yield page: input must explain selected-period basis');
assert.match(yieldPage, /does not annualise a quarterly or interim dividend automatically/, 'Dividend yield page: annualisation limitation must be explicit');
assert.match(yieldPage, /Gross dividend is not necessarily take-home cash/, 'Dividend yield page: gross versus net income distinction missing');
assert.match(yieldPage, /!Number\.isInteger\(shares\)/, 'Dividend yield page: share count must be validated as a whole number');
assert.match(yieldPage, /periodLabel=period==='Annual total'/, 'Dividend yield page: selected dividend period must affect result labelling');


const urduPage = fs.readFileSync(new URL('psx-calculator-urdu.html', root), 'utf8');
assert.match(urduPage, /<html lang="ur" dir="rtl">/, 'Urdu PSX page: Urdu language and RTL direction required');
assert.match(urduPage, /id="tradeNet"/, 'Urdu PSX page: net trade result missing');
assert.match(urduPage, /id="netDividend"/, 'Urdu PSX page: after-tax dividend result missing');
assert.match(urduPage, /id="totalReturn"/, 'Urdu PSX page: total-return result missing');
assert.match(urduPage, /id="breakEven"/, 'Urdu PSX page: break-even result missing');
assert.match(urduPage, /id="targetPrice"/, 'Urdu PSX page: target exit price result missing');
assert.match(urduPage, /Math\.max\(0,gross-sellCosts-invested\)/, 'Urdu PSX page: CGT should only be estimated on positive taxable gain');
assert.match(urduPage, /const netDiv=q\*dps\*\(1-divTaxPct\/100\)/, 'Urdu PSX page: dividend withholding formula missing');
assert.match(urduPage, /const be=\(invested\+sellCosts\)\/q/, 'Urdu PSX page: break-even formula missing');
assert.match(urduPage, /psx-calculator-urdu\.html/, 'Urdu PSX page: canonical URL missing');
assert.match(urduPage, /<meta property="og:image:alt"/, 'Urdu PSX page: social image alt text missing');
assert.match(urduPage, /@type":"FAQPage"/, 'Urdu PSX page: FAQ structured data missing');
assert.match(urduPage, /does not provide a buy, sell or investment recommendation|investment advice/i, 'Urdu PSX page: investment advice boundary missing');
assert.match(urduPage, /id="costDrag"/, 'Urdu PSX page: transaction-cost drag metric missing');
assert.match(urduPage, /id="requiredMove"/, 'Urdu PSX page: fee-inclusive break-even movement missing');
assert.match(urduPage, /id="recoveryPct"/, 'Urdu PSX page: loss recovery metric missing');
assert.match(urduPage, /id="downloadReport"/, 'Urdu PSX page: downloadable trade report control missing');
assert.match(urduPage, /calcora-psx-trade-report\.csv/, 'Urdu PSX page: CSV export filename missing');
assert.match(urduPage, /const costDragPct=tradedValue>0\?totalCosts\/tradedValue\*100:0/, 'Urdu PSX page: cost-drag formula missing');
assert.match(urduPage, /const requiredMovePct=\(be-buy\)\/buy\*100/, 'Urdu PSX page: required break-even price movement formula missing');
assert.match(urduPage, /lastReport=null/, 'Urdu PSX page: invalid inputs must disable stale report exports');
assert.match(urduPage, /new Blob\(\[csv\]/, 'Urdu PSX page: report should be generated client-side');
assert.match(urduPage, /PSX share profit calculator/, 'Urdu PSX page: natural Urdu/English mixed search intent missing');
assert.match(urduPage, /PSX Investor Awareness Guide/, 'Urdu PSX page: official investor awareness source missing');
assert.match(urduPage, /www\.fbr\.gov\.pk/, 'Urdu PSX page: official FBR source missing');
assert.match(urduPage, /PKR 890/, 'Urdu PSX page: worked example net result missing');
assert.match(urduPage, /Trade confirmation/, 'Urdu PSX page: transaction reconciliation checklist missing');
assert.match(urduPage, /100 روپے کا شیئر 110 روپے میں بیچنے پر 10 روپے فی شیئر خالص منافع ہوتا ہے/, 'Urdu PSX page: practical long-tail FAQ missing');
assert.match(urduPage, /"name":"پاکستان اسٹاک ایکسچینج میں شیئر کا خالص منافع کیسے معلوم کریں؟"/, 'Urdu PSX page: FAQ schema should align with visible Urdu query');
assert.equal((urduPage.match(/"@type":"Question"/g)||[]).length, 5, 'Urdu PSX page: FAQ structured data count should match the five key questions');

const urduInlineScripts = [...urduPage.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(([, script]) => script.trim()).filter(Boolean);
assert.ok(urduInlineScripts.length > 0, 'Urdu PSX page: inline script missing');
assert.doesNotThrow(() => new vm.Script(urduInlineScripts[urduInlineScripts.length - 1]), 'Urdu PSX page: calculator JavaScript must parse');


console.log('PSX SEO integrity regression checks: PASS');
const positionPage = fs.readFileSync(new URL('psx-position-size-calculator.html', root), 'utf8');
for (const id of ['buyCost','sellCost','cgt']) {
  assert.ok(positionPage.includes('id="' + id + '"'), 'PSX position sizing: missing cost assumption input ' + id);
}
assert.ok(positionPage.includes('e*(1+b)-s*(1-ss)'), 'PSX position sizing: stop-loss risk must include entered buy/sell costs');
assert.ok(positionPage.includes('c/(e*(1+b))'), 'PSX position sizing: affordability must include buy-side costs');
assert.ok(positionPage.includes('targetBeforeTax-taxPer'), 'PSX position sizing: target scenario must account for entered CGT assumption');
assert.ok(positionPage.includes('not official broker tariffs or a legal tax calculation'), 'PSX position sizing: cost/tax assumptions disclaimer missing');
assert.ok(positionPage.includes('Can I include PSX brokerage and transaction costs?'), 'PSX position sizing: cost assumption FAQ missing');

assert.ok(positionPage.includes('<h3>Does the CGT field calculate my legal tax liability?</h3>'), 'PSX position sizing: visible CGT FAQ missing');
assert.ok(positionPage.includes('<h3>Can I include PSX brokerage and transaction costs?</h3>'), 'PSX position sizing: visible costs FAQ missing');
const positionSchemas = [...positionPage.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map(([, json]) => JSON.parse(json));
const positionFaq = positionSchemas.find(schema => schema['@type'] === 'FAQPage');
assert.ok(positionFaq, 'PSX position sizing: FAQPage JSON-LD missing');
for (const question of ['Can I include PSX brokerage and transaction costs?','Does the CGT field calculate my legal tax liability?']) {
  assert.ok(positionFaq.mainEntity.some(item => item.name === question), 'PSX position sizing: structured FAQ missing ' + question);
  assert.ok(positionPage.includes('<h3>' + question + '</h3>'), 'PSX position sizing: visible FAQ mismatch ' + question);
}

const portfolioPage = fs.readFileSync(new URL('psx-portfolio-calculator.html', root), 'utf8');
assert.ok(portfolioPage.includes('Math.pow(x.allocation,2)'), 'PSX portfolio: HHI must use squared value weights');
assert.ok(portfolioPage.includes('Top 3 holdings weight'), 'PSX portfolio: top-three concentration metric missing');
assert.ok(portfolioPage.includes('Concentration index (HHI)'), 'PSX portfolio: HHI result missing');
assert.ok(portfolioPage.includes('Effective holdings estimate'), 'PSX portfolio: effective holdings metric missing');
assert.ok(portfolioPage.includes('does not account for sector overlap, correlation, liquidity or hidden common risks'), 'PSX portfolio: concentration limitations must be disclosed');


// Search-intent coverage for total PSX trade investment and separate dividend returns.
const psxPrimaryPage = fs.readFileSync(new URL('psx-calculator.html', root), 'utf8');
const psxPrimarySchemas = psxPrimaryPage.split('<script type="application/ld+json">').slice(1).map(part => JSON.parse(part.split('</script>')[0]));
const psxPrimaryFaq = psxPrimarySchemas.find(schema => schema['@type'] === 'FAQPage');
assert.ok(psxPrimaryFaq, 'PSX profit calculator FAQPage schema missing');
for (const question of ['How do I calculate the total amount invested in a PSX trade?','Does the total amount invested include dividends or the future selling value?']) {
  assert.ok(psxPrimaryPage.includes('<summary>' + question + '</summary>'), 'visible PSX FAQ missing ' + question);
  assert.ok(psxPrimaryFaq.mainEntity.some(item => item.name === question), 'PSX FAQ schema missing ' + question);
}
assert.ok(psxPrimaryFaq.mainEntity.every(item => psxPrimaryPage.includes(item.acceptedAnswer.text)), 'PSX FAQ answers must match visible content');
assert.ok(psxPrimaryPage.includes('Updated November 19, 2026'));
assert.ok(psxPrimaryPage.includes('article:modified_time" content="2026-11-19"'));


const totalReturnPage = fs.readFileSync(new URL('blog-psx-total-return.html', root), 'utf8');
const totalReturnDescription = 'Calculate PSX total return from share-price changes, dividends and trading costs. Follow a worked example and break-even method.';
assert.ok(totalReturnDescription.length >= 70 && totalReturnDescription.length <= 160, 'PSX total-return guide: description must fit a useful search snippet length');
assert.equal((totalReturnPage.match(/<meta name="description" content="([^"]*)"/i) || ['', ''])[1], totalReturnDescription, 'PSX total-return guide: meta description must be concise and free of duplicated fragments');
assert.equal((totalReturnPage.match(/<meta property="og:description" content="([^"]*)"/i) || ['', ''])[1], totalReturnDescription, 'PSX total-return guide: Open Graph description must match the search snippet');
assert.equal((totalReturnPage.match(/<meta name="twitter:description" content="([^"]*)"/i) || ['', ''])[1], totalReturnDescription, 'PSX total-return guide: Twitter description must match the search snippet');
const totalReturnSchemas = [...totalReturnPage.matchAll(/<script type="application\\/ld\\+json">([\\s\\S]*?)<\\/script>/gi)].map(([, json]) => JSON.parse(json));
const totalReturnArticle = totalReturnSchemas.find(schema => schema['@type'] === 'Article');
assert.ok(totalReturnArticle, 'PSX total-return guide: Article schema missing');
assert.equal(totalReturnArticle.description, totalReturnDescription, 'PSX total-return guide: Article schema description must match the visible search snippet');
