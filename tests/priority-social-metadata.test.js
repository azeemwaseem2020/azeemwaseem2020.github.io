import fs from "node:fs";
import assert from "node:assert/strict";

const cases = [
  ["psx-stock-comparison-calculator.html", "Calcora PSX Stock Comparison Calculator"],
  ["compound-interest-calculator.html", "Calcora Compound Interest Calculator"],
  ["sip-calculator.html", "Calcora SIP Calculator"],
  ["retirement-calculator.html", "Calcora Retirement Calculator"],
  ["simple-interest-calculator.html", "Calcora Simple Interest Calculator"],
];

for (const [file, alt] of cases) {
  const html = fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
  assert.ok(html.includes('<meta name="author" content="Abdul Qadir">'), `${file}: missing canonical author metadata`);
  assert.ok(html.includes('<meta property="og:image" content="https://azeemwaseem2020.github.io/og-image.png">'), `${file}: missing Open Graph image`);
  assert.ok(html.includes(`<meta property="og:image:alt" content="${alt}">`), `${file}: missing descriptive Open Graph image alt`);
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'), `${file}: Twitter card should use large image`);
  assert.ok(html.includes('<meta name="twitter:image" content="https://azeemwaseem2020.github.io/og-image.png">'), `${file}: missing Twitter image`);
}

console.log("Priority social metadata tests passed.");
