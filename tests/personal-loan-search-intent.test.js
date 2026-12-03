import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("personal-loan-calculator.html", "utf8");
const plain = page.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
const words = plain.trim().split(" ").length;

assert.match(page, /<title>Personal Loan Calculator Pakistan \| Calcora<\/title>/i, "Pakistan personal-loan title");
assert.match(page, /<meta name="description" content="[^"]{110,160}">/i, "specific search description");
assert.match(page, /<meta name="robots" content="index,follow/i, "page is indexable");
assert.doesNotMatch(page, /noindex/i, "no noindex directive");
assert.match(page, /<meta name="author" content="Abdul Qadir">/i, "canonical site author");
assert.doesNotMatch(page, /Calcora Editorial Team/i, "remove generic editorial-team attribution");
assert.equal((page.match(/<h1\b/gi) || []).length, 1, "one H1");
assert.match(page, /Personal Loan Calculator Pakistan — Monthly Payment & Total Cost/i, "Pakistan-specific H1");
assert.match(page, /Loan amount \(PKR\)/, "PKR amount input");
assert.match(page, /Monthly payment:<\/strong> PKR /, "PKR result output");
assert.match(page, /fixed-rate personal loan/i, "distinct personal-loan intent");
assert.match(page, /Key Fact Statement/i, "Pakistan lender offer guidance");
assert.match(page, /Can I use this as a personal loan EMI calculator in Pakistan\?/i, "visible Pakistan FAQ");
assert.ok(words >= 450, "page has substantive content");

const canonical = "https://azeemwaseem2020.github.io/personal-loan-calculator.html";
assert.ok(page.includes('<link rel="canonical" href="' + canonical + '">'), "self canonical");
const scripts = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, raw]) => JSON.parse(raw));
const app = scripts.find(x => x["@type"] === "SoftwareApplication");
const faq = scripts.find(x => x["@type"] === "FAQPage");
assert.ok(app, "SoftwareApplication schema");
assert.equal(app.author?.name, "Abdul Qadir", "schema author");
assert.equal(app.dateModified, "2026-12-01", "schema modification date");
assert.equal(app.offers?.priceCurrency, "PKR", "Pakistan currency in application offer schema");
assert.ok(faq?.mainEntity?.some(x => x.name === "Can I use this as a personal loan EMI calculator in Pakistan?"), "FAQ schema matches visible FAQ");

const homepage = readFileSync("index.html", "utf8");
for (const [label, href] of [["Personal Loan Calculator", "personal-loan-calculator.html"], ["Car Loan EMI Calculator", "car-loan-emi-pakistan.html"], ["Home Loan EMI Calculator", "home-loan-emi-pakistan.html"], ["Bank Loan Calculator", "pakistan-bank-loan-calculator.html"]]) {
  assert.ok(homepage.includes('<a href="' + href + '">' + label + '</a>'), "Homepage finance cluster links to " + label);
}

const emi = readFileSync("loan-emi-calculator.html", "utf8");
const bank = readFileSync("pakistan-bank-loan-calculator.html", "utf8");
const finance = readFileSync("finance-calculator-hub.html", "utf8");
const directory = readFileSync("calculators.html", "utf8");
const sitemap = readFileSync("sitemap.xml", "utf8");
const prioritySitemap = readFileSync("sitemap-pakistan-priority.xml", "utf8");
for (const [name, html] of [["EMI page", emi], ["Bank loan page", bank], ["Finance hub", finance], ["Calculator directory", directory], ["Main sitemap", sitemap], ["Pakistan priority sitemap", prioritySitemap]]) {
  assert.ok(html.includes("personal-loan-calculator.html"), name + " links to or lists the personal-loan page");
}
console.log("Personal-loan search-intent, indexability, schema, currency and internal-link tests passed.");
