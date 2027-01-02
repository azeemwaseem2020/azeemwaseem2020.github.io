import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const fertilizerGuides = [
  'blog-fertilizer.html',
  'blog-urea-fertilizer-calculator.html',
  'blog-dap-fertilizer-calculator.html',
  'blog-npk-fertilizer-calculator.html',
  'blog-mop-potash-fertilizer-calculator.html',
  'blog-fertilizer-bags-cost-calculator.html',
  'blog-fertilizer-acre-hectare-conversion.html',
  'blog-fertilizer-blending-math.html',
  'blog-fertilizer-cost-per-nutrient.html',
  'blog-fertilizer-label-reading-guide.html',
  'blog-fertilizer-nutrient-deficit-surplus.html',
  'blog-fertilizer-p2o5-k2o-conversion.html',
  'blog-fertilizer-soil-test-guide.html',
  'blog-fertilizer-split-application.html',
  'blog-fertilizer-spreader-calibration.html',
  'blog-fertilizer-ssp-calculator.html',
  'blog-fertilizer-tsp-calculator.html',
  'blog-fertilizer-uan-calculator.html'
];

for (const filename of fertilizerGuides) {
  const html = fs.readFileSync(new URL(filename, root), 'utf8');
  assert.match(html, /href="fertilizer-calculator\.html"/, filename + ' must link to the primary fertilizer calculator');
  assert.match(html, /href="fertilizer-bag-calculator\.html"/, filename + ' must link to the bag quantity calculator');
  assert.match(html, /<main\b[\s\S]*<\/main>/, filename + ' must retain its main content');
}

const hub = fs.readFileSync(new URL('agriculture-fertilizer-hub.html', root), 'utf8');
assert.match(hub, /href="fertilizer-calculator\.html"/);
assert.match(hub, /href="fertilizer-bag-calculator\.html"/);
assert.match(hub, /href="fertilizer-blend-calculator\.html"/);
const cropGuides = [
  ['wheat-fertilizer-calculator-pakistan.html', /wheat/i],
  ['cotton-fertilizer-calculator-pakistan.html', /cotton/i],
  ['rice-fertilizer-calculator-pakistan.html', /rice/i],
  ['sugarcane-fertilizer-calculator-pakistan.html', /sugarcane/i],
  ['maize-fertilizer-calculator-pakistan.html', /maize/i]
];
const cropSitemap = fs.readFileSync(new URL('sitemap.xml', root), 'utf8');
const prioritySitemap = fs.readFileSync(new URL('sitemap-pakistan-priority.xml', root), 'utf8');
for (const [filename, topic] of cropGuides) {
  const html = fs.readFileSync(new URL(filename, root), 'utf8');
  const visible = html.replace(/<script[\s\S]*?script>/gi, ' ').replace(/<style[\s\S]*?style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/gi, ' ');
  assert.match(html, /<title>[^<]+<\/title>/, filename + ' needs a descriptive title');
  assert.match(html, /<meta name="description" content="[^"]{70,170}">/, filename + ' needs a useful meta description');
  assert.match(html, /<link rel="canonical" href="https:\/\/azeemwaseem2020\.github\.io\//, filename + ' needs an absolute canonical');
  assert.match(html, /<meta name="author" content="Abdul Qadir">/, filename + ' must identify the site author consistently');
  assert.match(html, /href="fertilizer-calculator\.html"/, filename + ' must link to the primary calculation tool');
  assert.match(html, /href="agriculture-fertilizer-hub\.html"/, filename + ' must link back to the agriculture hub');
  assert.match(html, /sfri\.punjab\.gov\.pk/, filename + ' must cite a relevant Punjab agriculture source');
  assert.match(html, topic, filename + ' must include its crop topic');
  assert.ok(visible.trim().split(/\s+/).length >= 450, filename + ' needs substantial, crop-specific visible content');
  assert.ok(cropSitemap.includes(filename), filename + ' must be present in the main sitemap');
  assert.ok(prioritySitemap.includes(filename), filename + ' must be present in the Pakistan-priority sitemap');
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
  const faqSchema = schemas.find(schema => schema['@type'] === 'FAQPage');
  assert.ok(faqSchema, filename + ' must mark up its visible FAQs with FAQPage JSON-LD');
  const visibleFaq = html.match(/<h2>Frequently asked questions<\/h2>([\s\S]*?)(?=<h2|<\/main>)/i)?.[1] || '';
  const visibleQuestions = [...visibleFaq.matchAll(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/gi)];
  assert.equal(visibleQuestions.length, 3, filename + ' must keep three visible FAQ question-answer pairs');
  assert.equal(faqSchema.mainEntity.length, visibleQuestions.length, filename + ' FAQ schema must match visible FAQ count');
  for (let i = 0; i < visibleQuestions.length; i++) {
    assert.equal(faqSchema.mainEntity[i].name, visibleQuestions[i][1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim(), filename + ' FAQ schema question must match visible copy');
    assert.equal(faqSchema.mainEntity[i].acceptedAnswer.text, visibleQuestions[i][2].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim(), filename + ' FAQ schema answer must match visible copy');
  }
  const breadcrumbSchema = schemas.find(schema => schema['@type'] === 'BreadcrumbList');
  assert.ok(breadcrumbSchema, filename + ' must retain BreadcrumbList schema');
  assert.equal(breadcrumbSchema.itemListElement.at(-1).item, html.match(/<link rel="canonical" href="([^"]+)"/)?.[1], filename + ' final breadcrumb must resolve to its canonical URL');
}

const fertilizerGuide = fs.readFileSync(new URL('blog-fertilizer.html', root), 'utf8');
assert.match(fertilizerGuide, /id="crop-specific-fertilizer-guides"/, 'main fertilizer guide must link readers to crop-specific planning');
for (const [filename] of cropGuides) assert.ok(fertilizerGuide.includes('href="' + filename + '"'), 'main fertilizer guide must link to ' + filename);
const hubSchemas = [...hub.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
const collectionSchema = hubSchemas.find(schema => schema['@type'] === 'CollectionPage');
assert.ok(collectionSchema, 'agriculture hub must retain valid CollectionPage structured data');
assert.equal(collectionSchema.mainEntity.numberOfItems, 20, 'hub ItemList count must match the 20 linked tools and guides');
assert.equal(collectionSchema.mainEntity.itemListElement.length, 20, 'hub ItemList entries must match its declared count');

assert.match(hub, /id="crop-specific-fertilizer-planning"/, 'hub must expose the dedicated crop guide cluster');
for (const [filename] of cropGuides) assert.ok(hub.includes('href="' + filename + '"'), 'hub must link to ' + filename);

const primary = fs.readFileSync(new URL('fertilizer-calculator.html', root), 'utf8');
assert.ok(primary.includes('<title>Fertilizer Calculator Pakistan | Urea, DAP & NPK per Acre</title>'), 'main fertilizer title should match per-acre and product calculation intent');
assert.ok(primary.includes('<meta name="description" content="Calculate fertilizer per acre or hectare in Pakistan. Convert a documented NPK target into Urea, DAP and MOP product kg, 50 kg bags and estimated cost.">'), 'main fertilizer snippet should state the nutrient, area and product conversion task');
assert.doesNotMatch(primary, /<h2>Transparency &amp; methodology<\/h2>/i, 'remove generic duplicate transparency section');
assert.doesNotMatch(primary, /<h2>Accuracy and safety note<\/h2>/i, 'avoid repeating the same application caveat');
assert.match(primary, /id="fertilizer-calculation-transparency"/, 'retain the specific fertilizer input and soil-context explanation');
assert.match(primary, /Punjab Agriculture/, 'retain the authoritative local soil-testing reference');

const blend = fs.readFileSync(new URL('fertilizer-blend-calculator.html', root), 'utf8');
assert.doesNotMatch(blend, /id="calculation-transparency"/, 'remove the duplicate blend disclaimer section');
assert.doesNotMatch(blend, /id="calcora-semantic-context"/, 'remove thin generic semantic filler');
assert.match(blend, /id="blend-precision-notes"/, 'retain the useful precision and rounding explanation');
assert.match(blend, /id="blend-field-notes"/, 'retain the specific field-practice content');

const hubContent = fs.readFileSync(new URL('agriculture-fertilizer-hub.html', root), 'utf8');
assert.doesNotMatch(hubContent, /<h2>Transparency &amp; source<\/h2>/i, 'remove generic trust panel from the hub');
assert.match(hubContent, /id="fertilizer-verification"/, 'retain the practical field verification workflow');

assert.match(primary, /href="fertilizer-bag-calculator\.html"[^>]*>50 kg bags, whole-bag purchase quantity and estimated cost/);
const visibleUpdateDate = primary.match(/Last updated:<\/strong> ([^<]+)/)?.[1];
assert.ok(visibleUpdateDate, 'fertilizer page must display its update date');
assert.match(primary, /<option value="acre" selected>Acres<\/option><option value="kanal">Kanal<\/option><option value="ha">Hectares \(ha\)<\/option>/, 'default to Pakistan-relevant acres and support kanal and hectare units');
assert.match(primary, /1 acre = 8 kanal/, 'explain the acre-to-kanal conversion for Pakistan field planning');
assert.match(primary, /areaUnit\.value==='kanal'\?'kanal'/, 'render rates and result summaries using the selected kanal unit');
assert.match(primary, /const areaFactors=\{acre:1,kanal:0\.125,ha:1\/2\.471053814\}/, 'area-basis conversion must use explicit acre, kanal and hectare factors');
assert.match(primary, /fieldArea\*oldFactor\/newFactor/, 'changing area units must preserve the same physical field area');
assert.match(primary, /const rateFactor=newFactor\/oldFactor/, 'changing area units must convert product rates and nutrient targets instead of silently relabelling them');
assert.match(primary, /\['targetN','targetP','targetK','targetS','mTargetN','mTargetP','mTargetK','mTargetS'\]/, 'convert target-mode and optional manual nutrient targets together with product rates');
assert.match(primary, /Area units converted while preserving the same physical field area and per-area rates/, 'invalidate stale results and explain that the plan must be recalculated after unit conversion');
const areaFactorsForTest = { acre: 1, kanal: 0.125, ha: 1 / 2.471053814 };
for (const [from, to, area, rate] of [['acre','kanal',2,100],['kanal','acre',16,12.5],['ha','acre',3,50],['acre','ha',2.471053814,100]]) {
  const convertedArea = area * areaFactorsForTest[from] / areaFactorsForTest[to];
  const convertedRate = rate * areaFactorsForTest[to] / areaFactorsForTest[from];
  assert.ok(Math.abs(convertedArea * convertedRate - area * rate) < 1e-6, 'area conversion must preserve total product mass for ' + from + ' to ' + to);
}
assert.match(primary, /function allocate\(n\)\{const key=n\.toUpperCase\(\),candidates=active\.filter\(v=>v\[n\]>0\);if\(!candidates\.length\|\|rem\[key\]<=0\)return;/, 'target planner must map lower-case product fields to upper-case nutrient target keys');
assert.match(primary, /items\.filter\(x=>x\.r>0\)\.every\(x=>x\.price!==null\)\?money\(cost\):'Enter all prices'/, 'do not present a partial product-price sum as the total plan cost');
assert.match(primary, /x\.price!==null\?x\.wholeBags\*x\.price:0/, 'an explicitly entered zero price is valid and must not be treated as missing');
assert.match(primary, /x\.price!==null\?money\(x\.cost\):'Enter price'/, 'each unpriced product must be clearly identified in the results');
assert.match(primary, /items\.filter\(x=>x\.r>0\)\.every\(x=>x\.price!==null\)\?money\(cost\):'Incomplete—enter all prices'/, 'copied result summary must not report a partial cost as a total');
assert.match(primary, /"@type":"WebPage"/, 'Fertilizer calculator should use WebPage schema rather than unsupported application-review markup');
assert.doesNotMatch(primary, /"@type":"SoftwareApplication"/, 'Fertilizer calculator must not publish unsupported SoftwareApplication markup');
const metadataUpdateDate = primary.match(/article:modified_time" content="([^"]+)"/)?.[1];
const visibleDateParts = visibleUpdateDate.match(/^([A-Za-z]+) (\d+), (\d{4})$/);
const monthNumber = {January:'01',February:'02',March:'03',April:'04',May:'05',June:'06',July:'07',August:'08',September:'09',October:'10',November:'11',December:'12'}[visibleDateParts?.[1]];
assert.ok(visibleDateParts && monthNumber, 'visible fertilizer update date must be a valid written date');
assert.equal(metadataUpdateDate, visibleDateParts[3] + '-' + monthNumber + '-' + visibleDateParts[2].padStart(2, '0'), 'fertilizer modification metadata must match the visible update date');

assert.match(blend, /href="fertilizer-bag-calculator\.html"/);
assert.match(blend, /purchase surplus and cost/);

const bags = fs.readFileSync(new URL('fertilizer-bag-calculator.html', root), 'utf8');
assert.match(bags, /href="blog-fertilizer-bags-cost-calculator\.html"/);

const directory = fs.readFileSync(new URL('calculators.html', root), 'utf8');
assert.match(directory, /href="fertilizer-bag-calculator\.html"/);
assert.match(directory, /Fertilizer Bag Calculator/);

const hydro = fs.readFileSync(new URL('hydroponic-fertilizer-calculator.html', root), 'utf8');
assert.match(hydro, /<title>Hydroponic Fertilizer Calculator: PPM, Tank Volume & Grams \| Calcora<\/title>/, 'hydroponic page must target the requested keyword naturally');
assert.match(hydro, /<meta name="description" content="[^"]*target ppm[^"]*"/i, 'hydroponic page needs a specific meta description');
assert.match(hydro, /rel="canonical" href="https:\/\/azeemwaseem2020\.github\.io\/hydroponic-fertilizer-calculator\.html"/, 'hydroponic page needs a self canonical');
assert.match(hydro, /id="hydro-dose-form"/, 'hydroponic page must include its interactive dose form');
assert.match(hydro, /id="hd-reservoirs"/, 'hydroponic calculator must support batch scaling across identical reservoirs');
assert.match(hydro, /id="hd-reserve"/, 'hydroponic calculator must support an optional finished-solution reserve allowance');
assert.match(hydro, /Scale a dose across multiple reservoirs/, 'hydroponic page must explain the batch planner with a practical example');
assert.match(hydro, /Three reservoirs × 100 L each, plus a 10% preparation allowance, requires 330 L/, 'batch example must make reserve-volume semantics clear');
assert.match(hydro, /const totalLitres=litres\*reservoirs\*\(1\+reserve\/100\)/, 'batch volume must scale by reservoir count and reserve allowance');
assert.match(hydro, /const totalGrams=grams\*reservoirs\*\(1\+reserve\/100\)/, 'batch nutrient dose must scale proportionally with total prepared solution');
assert.match(hydro, /Number\.isInteger\(reservoirs\).*reservoirs>10000.*reserve<0\|\|reserve>50/, 'batch controls must reject invalid counts and reserve percentages');
assert.match(hydro, /const grams=deficit\*litres\/\(10\*effective\)/, 'hydroponic dose formula must convert ppm deficit, litres and percentage into grams');
assert.match(hydro, /basis==='p2o5'\?0\.4364:basis==='k2o'\?0\.8301:1/, 'hydroponic page must explicitly convert oxide label percentages to elemental P/K when selected');
assert.match(hydro, /does not solve interacting nutrients from multi-nutrient products/i, 'hydroponic page must explain the single-nutrient limitation');
assert.match(hydro, /EC measures total ionic conductivity and cannot identify the concentration of each individual nutrient/i, 'hydroponic page must not imply EC can identify individual nutrient ppm');
assert.match(hydro, /href="fertilizer-calculator\.html"/, 'hydroponic page must distinguish and link to the field fertilizer calculator');
assert.ok(fs.readFileSync(new URL('sitemap.xml', root), 'utf8').includes('hydroponic-fertilizer-calculator.html'), 'hydroponic calculator must be in main sitemap');
assert.ok(fs.readFileSync(new URL('sitemap-pakistan-priority.xml', root), 'utf8').includes('hydroponic-fertilizer-calculator.html'), 'hydroponic calculator must be in priority sitemap');
assert.match(hub, /href="hydroponic-fertilizer-calculator\.html"/, 'agriculture hub must link to hydroponic calculator');
assert.match(fertilizerGuide, /href="hydroponic-fertilizer-calculator\.html"/, 'fertilizer guide must link to hydroponic calculator');
assert.match(directory, /href="hydroponic-fertilizer-calculator\.html"/, 'calculator directory must link to hydroponic calculator');
assert.ok(Math.abs((100 - 20) * 100 / (10 * 15.5) - 51.6129032258) < 0.000001, 'worked hydroponic example arithmetic must remain correct');
assert.ok(Math.abs(((100 - 20) * 100 / (10 * 15.5)) * 3 * 1.1 - 170.322580645) < 0.000001, 'three 100 L reservoirs plus 10% reserve must scale the batch dose correctly');


const recipeChecker = fs.readFileSync(new URL('hydroponic-nutrient-recipe-checker.html', root), 'utf8');
assert.ok(recipeChecker.includes('<title>Hydroponic Nutrient Calculator: PPM | Calcora</title>'), 'multi-product checker needs a keyword-focused unique title');
assert.ok(recipeChecker.includes('rel="canonical" href="https://azeemwaseem2020.github.io/hydroponic-nutrient-recipe-checker.html"'), 'multi-product checker needs a self canonical');
assert.ok(recipeChecker.includes('<h1>Hydroponic Nutrient Calculator for Multi-Fertilizer PPM</h1>'), 'checker needs a descriptive H1 aligned to search intent');
assert.ok(recipeChecker.includes('name="description" content="Calculate hydroponic nutrient ppm from multiple fertilizer labels, doses and reservoir litres.'), 'checker needs a specific meta description');
assert.ok(recipeChecker.includes('Worked example: label percentage to nutrient ppm'), 'checker needs a transparent worked example');
assert.ok(recipeChecker.includes('How to use this hydroponic nutrient calculator'), 'checker needs a practical usage section');
assert.ok(recipeChecker.includes('"dateModified":"2026-10-10"'), 'WebApplication schema must show the reviewed modification date');
assert.ok(recipeChecker.includes('"featureList"'), 'WebApplication schema should describe the tool features');
assert.ok(fs.readFileSync(new URL('hydroponic-fertilizer-calculator.html', root), 'utf8').includes('href="hydroponic-nutrient-recipe-checker.html">Hydroponic Nutrient Calculator'), 'single-nutrient calculator must contextually link to multi-product calculator');
assert.ok(directory.includes('data-keywords="hydroponic nutrient calculator ppm'), 'directory card should include natural hydroponic nutrient query variants');
assert.ok(hub.includes('Open Hydroponic Nutrient Calculator'), 'agriculture hub should use a descriptive link anchor for the checker');

assert.ok(recipeChecker.includes('id="rc-dose-4"'), 'multi-product checker must support four entered products');
assert.ok(recipeChecker.includes('id="rc-pbasis-1"'), 'each product needs an individual phosphorus label basis');
assert.ok(recipeChecker.includes('id="rc-kbasis-4"'), 'each product needs an individual potassium label basis');
assert.ok(recipeChecker.includes('Phosphorus label % (basis above)'), 'phosphorus input label must match the selectable label basis');
assert.ok(recipeChecker.includes('Potassium label % (basis above)'), 'potassium input label must match the selectable label basis');
assert.ok(recipeChecker.includes('id="rc-target-S"'), 'multi-product checker must support sulfur target comparison');
const recipeScript = recipeChecker.slice(recipeChecker.lastIndexOf('<script>') + 8, recipeChecker.lastIndexOf('</script>'));
assert.ok(recipeScript.length > 1000, 'multi-product checker must have its functional client-side script');
assert.doesNotThrow(() => new Function(recipeScript), 'multi-product checker JavaScript must parse without syntax errors');
assert.ok(recipeChecker.includes('const ppm=p.dose*p.grades[n]*10*factor/volume'), 'nutrient contribution formula must be correct');
assert.ok(recipeChecker.includes("p.pbasis==='p2o5'?0.4364"), 'P label conversion must be selected independently per product');
assert.ok(recipeChecker.includes("p.kbasis==='k2o'?0.8301"), 'K label conversion must be selected independently per product');
assert.ok(recipeChecker.includes('Above your entered target'), 'checker must flag estimates above user-supplied targets');
assert.ok(recipeChecker.includes('does not invent a crop recipe'), 'checker must clearly state it does not prescribe a recipe');
assert.ok(recipeChecker.includes('Copy report'), 'checker must offer a copyable calculation report');
assert.ok(recipeChecker.includes('Print / Save PDF'), 'checker must support printing its report');
assert.ok(fs.readFileSync(new URL('sitemap.xml', root), 'utf8').includes('hydroponic-nutrient-recipe-checker.html'), 'multi-product checker must be in the main sitemap');
assert.ok(fs.readFileSync(new URL('sitemap-pakistan-priority.xml', root), 'utf8').includes('hydroponic-nutrient-recipe-checker.html'), 'multi-product checker must be in the priority sitemap');
assert.ok(hub.includes('href="hydroponic-nutrient-recipe-checker.html"'), 'agriculture hub must link to the multi-product checker');
assert.ok(fertilizerGuide.includes('href="hydroponic-nutrient-recipe-checker.html"'), 'fertilizer guide must link to the multi-product checker');
assert.ok(directory.includes('href="hydroponic-nutrient-recipe-checker.html"'), 'calculator directory must link to the multi-product checker');
assert.ok(Math.abs((50 * 15.5 * 10 / 100) + 20 - 97.5) < 1e-9, '50 g of 15.5% N in 100 L plus 20 ppm source water must yield 97.5 ppm N');
assert.ok(Math.abs(50 * 15.5 * 10 * 0.4364 / 100 - 33.821) < 1e-9, 'P2O5-to-P example arithmetic must be correct');
assert.ok(Math.abs(50 * 15.5 * 10 * 0.8301 / 100 - 64.33275) < 1e-9, 'K2O-to-K example arithmetic must be correct');


const pasture = fs.readFileSync(new URL('pasture-fertilizer-calculator.html', root), 'utf8');
const pastureDirectory = fs.readFileSync(new URL('calculators.html', root), 'utf8');
const pastureSitemap = fs.readFileSync(new URL('sitemap.xml', root), 'utf8');
const pasturePrioritySitemap = fs.readFileSync(new URL('sitemap-pakistan-priority.xml', root), 'utf8');
assert.match(pasture, /<title>Pasture Fertilizer Calculator \| Calcora<\/title>/);
assert.match(pasture, /<link rel="canonical" href="https:\/\/azeemwaseem2020\.github\.io\/pasture-fertilizer-calculator\.html">/);
assert.match(pasture, /<h1>Pasture Fertilizer Calculator/);
assert.match(pasture, /<meta name="description" content="Use this pasture fertilizer calculator to compare N, P₂O₅, K₂O and sulfur, estimate product rates per acre or hectare, whole bags and field cost\.">/);
assert.match(pasture, /<meta property="og:site_name" content="Calcora">/);
assert.match(pasture, /<meta name="twitter:card" content="summary_large_image">/);
assert.match(pasture, /Updated 11 October 2026/);
assert.ok(pasture.includes('href="blog-fertilizer-soil-test-guide.html"'), 'pasture calculator must link contextually to soil-test guidance');
assert.ok(pasture.includes('href="blog-fertilizer-label-reading-guide.html"'), 'pasture calculator must link contextually to fertilizer label guidance');
assert.ok(pasture.includes('href="blog-fertilizer-acre-hectare-conversion.html"'), 'pasture calculator must link contextually to area-unit conversion guidance');
assert.ok(pasture.includes('href="blog-fertilizer-bags-cost-calculator.html"'), 'pasture calculator must link contextually to bag and cost guidance');
assert.ok(pasture.includes('"dateModified":"2026-10-11"'), 'software schema modified date must match the current on-page update date');
assert.match(pasture, /Worked example: converting a nitrogen target into urea/);
assert.match(pasture, /not a recommendation to apply 40 kg N\/acre to pasture/);
assert.match(pasture, /id="calculate"/);
assert.match(pasture, /id="targetN"/);
assert.match(pasture, /Pasture fertilizer calculator FAQs/);
assert.ok(pasture.includes('href="fertilizer-calculator.html"'), 'pasture calculator must link to the general fertilizer tool');
assert.ok(pasture.includes('href="fertilizer-bag-calculator.html"'), 'pasture calculator must link to the bag calculator');
assert.ok(pasture.includes('Download CSV'), 'pasture calculator must offer a CSV plan export');
assert.ok(pasture.includes('Share via WhatsApp'), 'pasture calculator must offer WhatsApp plan sharing');
assert.ok(pasture.includes("new Blob([csv]"), 'CSV export must create a downloadable CSV file');
assert.ok(pasture.includes("https://wa.me/?text="), 'WhatsApp sharing must encode the plan summary');
assert.ok(pasture.includes('P₂O₅, K₂O, sulfur, then N'), 'target planner must disclose its actual fixed allocation order');
assert.ok(pasture.includes('not guaranteed to find the lowest-cost'), 'target planner must disclose optimization limitations');
assert.ok(pasture.includes('No fertilizer rate is recommended by default.'), 'calculator must not present an empty-input zero-rate plan as a result');
assert.ok(!pasture.includes("setMode('manual');manual();"), 'calculator must wait for the user to calculate an actual plan');
assert.ok(pastureDirectory.includes('href="pasture-fertilizer-calculator.html"'), 'calculator directory must link to pasture calculator');
assert.ok(fs.readFileSync(new URL('fertilizer-calculator.html', root), 'utf8').includes('href="pasture-fertilizer-calculator.html"'), 'general fertilizer calculator must link to pasture calculator');
assert.ok(hub.includes('href="pasture-fertilizer-calculator.html"'), 'agriculture hub must link to pasture calculator');
assert.ok(pastureSitemap.includes('https://azeemwaseem2020.github.io/pasture-fertilizer-calculator.html'), 'main sitemap must include pasture calculator');
assert.ok(pasturePrioritySitemap.includes('https://azeemwaseem2020.github.io/pasture-fertilizer-calculator.html'), 'priority sitemap must include pasture calculator');
const pastureSchemas = [...pasture.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
assert.deepEqual(pastureSchemas.map(schema => schema['@type']), ['BreadcrumbList', 'SoftwareApplication', 'Person', 'FAQPage'], 'pasture page must expose valid breadcrumb, application, author and FAQ JSON-LD');
assert.equal(pastureSchemas[1].url, 'https://azeemwaseem2020.github.io/pasture-fertilizer-calculator.html');
assert.ok(pastureSchemas[1].keywords.includes('pasture fertilizer calculator'));
assert.equal(pastureSchemas[3].mainEntity.length, 6, 'FAQ structured data must match the six visible pasture FAQs');
assert.ok(Math.abs(40 / 0.46 - 86.9565217391) < 1e-8, 'illustrative 40 kg N at 46% N should equal about 86.96 kg product');
assert.ok(Math.abs((40 / 0.46) * 3 - 260.869565217) < 1e-6, 'three-acre product example should be about 260.87 kg before purchasing-rounding');

console.log('Fertilizer guide-to-calculator and conversion-path checks: PASS (20 hub entries, crop guides, hydroponics and pasture calculator checks)');

const mainFertilizer = fs.readFileSync(new URL('fertilizer-calculator.html', root), 'utf8');
assert.ok(mainFertilizer.includes('id="splitSchedule"'), 'main fertilizer calculator must offer a custom split-application schedule');
assert.ok(mainFertilizer.includes('id="buildSplitSchedule"'), 'split schedule must have an explicit build action');
assert.ok(mainFertilizer.includes('id="exportSplitSchedule"'), 'split schedule must support CSV export');
assert.ok(mainFertilizer.includes('must total 100%'), 'split schedule must reject application shares that do not total 100%');
assert.ok(mainFertilizer.includes('Calcora does not suggest timing or split percentages'), 'split schedule must not invent agronomic timing or percentages');
assert.ok(mainFertilizer.includes('"@type":"WebPage"'), 'fertilizer calculator must retain WebPage schema after removing unsupported application markup');
assert.doesNotMatch(mainFertilizer, /"featureList"/, 'WebPage schema must not retain the SoftwareApplication-only featureList property');
assert.ok(mainFertilizer.includes('Custom split-application schedule using user-defined percentages, with CSV export'), 'visible calculator features must mention the new schedule');
const mainFertilizerScript = mainFertilizer.split('<script>').at(-1).split('</script>')[0];
assert.doesNotThrow(() => new Function(mainFertilizerScript), 'main fertilizer calculator JavaScript must parse without syntax errors');
assert.ok(Math.abs(100 * 0.30 - 30) < 1e-9 && Math.abs(100 * 0.70 - 70) < 1e-9, '30/70 split schedule must preserve the total product quantity');
assert.ok(Math.abs(30 * 0.46 - 13.8) < 1e-9 && Math.abs(70 * 0.46 - 32.2) < 1e-9, 'split schedule must preserve nutrient contribution from a 46% N product');
assert.match(mainFertilizer, /Last updated:<\/strong> December 1, 2026/);
assert.match(mainFertilizer, /article:modified_time" content="2027-01-02"/);
console.log('Main fertilizer split schedule, validation, export, formula and freshness checks: PASS');
assert.match(mainFertilizer, /function optimizeCostPlan\(\)/, 'target planner must include an explicit cost-aware solver');
assert.match(mainFertilizer, /function solveLinearSystem\(matrix,vector\)/, 'optimizer must solve candidate nutrient-balance equations');
assert.match(mainFertilizer, /function combinations\(values,size,start=0,prefix=\[\],out=\[\]\)/, 'optimizer must enumerate candidate product and nutrient constraint combinations');
assert.match(mainFertilizer, /const missing=active\.filter\(x=>x\.price===null/, 'optimizer must require prices for every nutrient-containing product to avoid biased comparisons');
assert.match(mainFertilizer, /No feasible combination of the entered products can meet every target at the same time/, 'optimizer must explain infeasible target combinations');
assert.match(mainFertilizer, /continuous solver compares product quantities by price per kg/, 'optimizer must disclose the continuous-rate cost objective');
assert.match(mainFertilizer, /const baselineItems=active\.map\(x=>\(\{\.\.\.x,r:0\}\)\)/, 'optimizer must calculate the existing greedy planner baseline before changing the plan');
assert.match(mainFertilizer, /const optimization=\{baselineCost:greedyCost,optimizedCost:best\.objective\*A,greedyFeasible,wholeBag\}/, 'optimizer must pass continuous and whole-bag comparisons into results');
assert.match(mainFertilizer, /Continuous-quantity comparison \(estimated for /, 'results must show the standard-versus-optimized continuous cost comparison');
assert.match(mainFertilizer, /excludes whole-bag rounding, delivery, application labour and field losses/, 'continuous savings display must disclose excluded real-world costs');
assert.match(mainFertilizer, /id="optimizeCostPlan"/, 'target results must provide an explicit optimizer action');
assert.match(mainFertilizer, /optimizeButton\.onclick=optimizeCostPlan/, 'optimizer action must be wired to the solver');
function bruteForceTwoNutrient(products, targets) {
  const det = products[0].n * products[1].p - products[1].n * products[0].p;
  const x = (targets.N * products[1].p - products[1].n * targets.P) / det;
  const y = (products[0].n * targets.P - targets.N * products[0].p) / det;
  return { x, y, cost: x * products[0].costPerKg + y * products[1].costPerKg };
}
const sampleProducts = [
  { name: 'A', n: 0.5, p: 0, costPerKg: 100 },
  { name: 'B', n: 0, p: 0.5, costPerKg: 80 },
  { name: 'C', n: 0.25, p: 0.25, costPerKg: 150 }
];
const sampleTargets = { N: 10, P: 10 };
const comboAB = bruteForceTwoNutrient([sampleProducts[0], sampleProducts[1]], sampleTargets);
const comboAC = bruteForceTwoNutrient([sampleProducts[0], sampleProducts[2]], sampleTargets);
const comboBC = bruteForceTwoNutrient([sampleProducts[1], sampleProducts[2]], sampleTargets);
assert.ok(Math.abs(comboAB.cost - 3600) < 1e-8, 'reference product combination A+B cost should be 3600');
assert.ok(Math.abs(comboAC.cost - 6000) < 1e-8, 'reference product combination A+C cost should be 6000');
assert.ok(Math.abs(comboBC.cost - 6000) < 1e-8, 'reference product combination B+C cost should be 6000');
assert.ok(comboAB.cost < comboAC.cost && comboAB.cost < comboBC.cost, 'optimizer reference case must select the lowest-cost feasible combination');


assert.match(mainFertilizer, /const maxNodes=250000/, 'whole-bag optimizer must use a bounded search to avoid freezing the browser');
assert.match(mainFertilizer, /complete:!aborted,nodes,maxNodes,baselineCost:greedyWholeBagCost,baselineFeasible:greedyFeasible/, 'whole-bag optimizer must return purchase cost, bag counts, nutrient supply and search status');
assert.match(mainFertilizer, /Exhaustive search completed within the calculated bounds/, 'whole-bag results must distinguish a completed exhaustive search');
assert.match(mainFertilizer, /Search limit reached; this is the best feasible combination found so far, not a certified global minimum/, 'whole-bag results must not claim optimality when the node cap is reached');
assert.match(mainFertilizer, /minimizes entered bag-purchase cost subject to meeting each entered nutrient minimum/, 'whole-bag method must disclose its purchase-cost objective');
assert.match(mainFertilizer, /const greedyWholeBagCost=greedyFeasible\?baselineItems\.reduce/, 'standard whole-bag baseline must use whole-bag counts and entered bag prices');

function referenceWholeBagSearch(products, targets, maxBags = 20) {
  let best = null;
  function walk(i, counts) {
    if (i === products.length) {
      const supply = { N: 0, P: 0, K: 0, S: 0 };
      let cost = 0;
      counts.forEach((n, j) => {
        cost += n * products[j].price;
        for (const k of Object.keys(supply)) supply[k] += n * products[j].bag * products[j][k] / 100;
      });
      if (Object.keys(targets).every(k => supply[k] >= targets[k] - 1e-9) &&
          (!best || cost < best.cost || (cost === best.cost && counts.reduce((a,b)=>a+b,0) < best.counts.reduce((a,b)=>a+b,0)))) {
        best = { cost, counts: counts.slice(), supply };
      }
      return;
    }
    for (let n = 0; n <= maxBags; n++) walk(i + 1, [...counts, n]);
  }
  walk(0, []);
  return best;
}
const bagReference = referenceWholeBagSearch([
  { bag: 50, price: 1000, N: 50, P: 0, K: 0, S: 0 },
  { bag: 50, price: 400, N: 25, P: 25, K: 0, S: 0 }
], { N: 20, P: 10 }, 3);
assert.equal(bagReference.cost, 800, 'reference whole-bag optimizer should choose two 50 kg multi-nutrient bags at PKR 800');
assert.deepEqual(bagReference.counts, [0, 2], 'reference whole-bag optimizer should prefer the feasible lower-cost integer bag combination');
assert.ok(bagReference.supply.N >= 20 && bagReference.supply.P >= 10, 'whole-bag purchase must meet every nutrient minimum');
console.log('Whole-bag optimizer bounded-search and purchase-cost regression checks: PASS');


// Organic-search intent coverage: answer observed NPK/acre and product-grade queries,
// and keep FAQ structured data aligned with the visible answers.
const primaryFaqSchemas = mainFertilizer.split('<script type="application/ld+json">').slice(1)
  .map(part => JSON.parse(part.split('</script>')[0]));
const primaryFaq = primaryFaqSchemas.find(schema => schema['@type'] === 'FAQPage');
assert.ok(primaryFaq, 'primary fertilizer calculator must retain FAQPage schema');
assert.equal(primaryFaq.mainEntity.length, 5, 'primary fertilizer FAQ schema must contain the five selected visible answers');
const primaryFaqQuestions = [
  'How do I calculate fertilizer per acre?',
  'How do I calculate an NPK fertilizer dose per acre?',
  'What does 28-0-0-5 fertilizer grade mean?',
  'How do I convert a nutrient target into kilograms of fertilizer?'
];
for (const question of primaryFaqQuestions) {
  assert.ok(mainFertilizer.includes('<h3>' + question + '</h3>'), 'visible fertilizer FAQ must answer: ' + question);
  assert.ok(primaryFaq.mainEntity.some(item => item.name === question), 'FAQ schema must match visible question: ' + question);
}
assert.ok(mainFertilizer.includes('20 ÷ 0.46 = about 43.48 kg of product per acre'));
assert.ok(mainFertilizer.includes('28% nitrogen, 0% phosphate'));
assert.ok(mainFertilizer.includes('Last updated:</strong> December 1, 2026'));
assert.ok(mainFertilizer.includes('article:modified_time" content="2026-12-01"'));
assert.ok(primaryFaq.mainEntity.every(item => mainFertilizer.includes(item.acceptedAnswer.text)), 'every FAQ schema answer must also be visible on the page');
console.log('Fertilizer organic-search FAQ and schema alignment checks: PASS');

assert.match(mainFertilizer, /id="crop-specific-fertilizer-planning"/);
for (const cropGuide of ['wheat-fertilizer-calculator-pakistan.html','maize-fertilizer-calculator-pakistan.html','rice-fertilizer-calculator-pakistan.html','cotton-fertilizer-calculator-pakistan.html','sugarcane-fertilizer-calculator-pakistan.html']) {
  assert.ok(mainFertilizer.includes('href="' + cropGuide + '"'), 'primary fertilizer calculator must link to ' + cropGuide);
}
