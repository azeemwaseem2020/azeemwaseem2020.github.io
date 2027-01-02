import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("pakistan-bank-loan-calculator.html", "utf8");
const plain = page.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
const words = plain.trim().split(" ").length;

assert.match(page, /<title>Bank Loan Comparison Calculator Pakistan \| Compare EMI \| Calcora<\/title>/);
const description = page.match(/<meta name="description" content="([^"]+)">/)?.[1] ?? "";
assert.ok(description.length >= 120 && description.length <= 160, "specific search description length");
assert.match(page, /<meta name="robots" content="index,follow/i);
assert.match(page, /<meta name="author" content="Abdul Qadir">/);
assert.equal((page.match(/<h1\b/gi) || []).length, 1, "one H1");
assert.match(page, /Bank Loan Comparison Calculator Pakistan — Compare Monthly Installments/);
for (const bank of ["HBL", "UBL", "Meezan Bank", "MCB"]) assert.ok(page.includes(bank), bank + " comparison option");
assert.match(page, /id="principal"/);
assert.match(page, /id="term-months"/);
assert.match(page, /id="rate1"/);
assert.match(page, /id="fee1"/);
assert.match(page, /id="compare-offers"/);
assert.match(page, /lowest estimated outlay first/);
assert.match(page, /annualRate \/ 1200/);
assert.match(page, /scheduled \+ fee/);
assert.match(page, /Ijarah and Musharakah/);
assert.match(page, /does not publish or assume bank-specific rates/i);
assert.match(page, /not a bank quote, eligibility check, approval/i);
assert.ok(words >= 500, "substantive Pakistan bank comparison guidance");

const canonical = "https://azeemwaseem2020.github.io/pakistan-bank-loan-calculator.html";
assert.ok(page.includes('<link rel="canonical" href="' + canonical + '">'));
const scripts = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, raw]) => JSON.parse(raw));
assert.ok(scripts.some(x => x["@type"] === "WebApplication"), "WebApplication schema");
const faq = scripts.find(x => x["@type"] === "FAQPage");
assert.ok(faq?.mainEntity?.some(x => x.name === "Does Calcora use live HBL, UBL, Meezan or MCB loan rates?"), "FAQ schema");

const sitemap = readFileSync("sitemap.xml", "utf8");
const priority = readFileSync("sitemap-pakistan-priority.xml", "utf8");
for (const [name, xml] of [["main sitemap", sitemap], ["Pakistan priority sitemap", priority]]) {
  assert.match(xml, /pakistan-bank-loan-calculator\.html<\/loc><lastmod>2027-01-02<\/lastmod>/, name + " has current page revision");
}
const homepage = readFileSync("index.html", "utf8");
assert.ok(homepage.includes('href="pakistan-bank-loan-calculator.html"'), "homepage finance cluster link");
const financeHub = readFileSync("finance-calculator-hub.html", "utf8");
assert.ok(financeHub.includes("pakistan-bank-loan-calculator.html"), "finance hub includes page");
console.log("Bank loan comparison SEO, schema, calculator and internal-link checks passed.");
