import fs from "node:fs";
import assert from "node:assert/strict";

const cases = [
  ["psx-stock-comparison-calculator.html", "Calcora PSX Stock Comparison Calculator"],
  ["compound-interest-calculator.html", "Calcora Compound Interest Calculator"],
];

for (const [file, alt] of cases) {
  const html = fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
  assert.match(html, /<meta property="og:image" content="https:\/\/azeemwaseem2020\.github\.io\/og-image\.png">/, `${file}: missing Open Graph image`);
  assert.match(html, new RegExp(`<meta property="og:image:alt" content="${alt.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}">`), `${file}: missing descriptive Open Graph image alt`);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image">/, `${file}: Twitter card should use large image`);
  assert.match(html, /<meta name="twitter:image" content="https:\/\/azeemwaseem2020\.github\.io\/og-image\.png">/, `${file}: missing Twitter image`);
}

console.log("Priority social metadata tests passed.");
