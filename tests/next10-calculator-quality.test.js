import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const pages = [
  "hours-to-days-calculator.html",
  "interest-rate-calculator.html",
  "ellipse-area-calculator.html",
  "distance-between-points-calculator.html",
  "eps-calculator.html",
  "amps-to-watts-calculator.html",
  "days-to-weeks-calculator.html",
  "area-calculator.html",
  "down-payment-calculator.html",
  "kg-to-lb-calculator.html"
];
for (const path of pages) {
  const html = readFileSync(path, "utf8");
  const canonical = "https://azeemwaseem2020.github.io/" + path;
  assert.match(html, /<title[^>]*>[^<]+<\/title>/i, path + ": title");
  assert.equal((html.match(/<h1\b/gi) || []).length, 1, path + ": one H1");
  assert.equal((html.match(/<link[^>]+rel=["']canonical["']/gi) || []).length, 1, path + ": one canonical");
  assert.ok(html.includes(canonical), path + ": canonical URL");
  assert.match(html, /<meta[^>]+name=["']author["'][^>]+content=["']Abdul Qadir["']/i, path + ": author metadata");
  assert.match(html, /property=["']og:title["']/i, path + ": OG title");
  assert.match(html, /property=["']og:description["']/i, path + ": OG description");
  assert.match(html, /name=["']twitter:card["']/i, path + ": Twitter card");
  const blocks = [...html.matchAll(/<script type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];
  assert.ok(blocks.length, path + ": JSON-LD");
  let app = false;
  for (const [, raw] of blocks) {
    const schema = JSON.parse(raw.trim());
    if (schema["@type"] === "WebPage") {
      app = true;
      assert.equal(schema.url, canonical, path + ": schema canonical");
      assert.equal(schema.author?.name, "Abdul Qadir", path + ": schema author");
      assert.equal(schema.dateModified, path === "hours-to-days-calculator.html" ? "2026-10-27" : "2026-10-19", path + ": schema date");
    }
  }
  assert.ok(app, path + ": WebPage schema");
  assert.ok(!blocks.some(([, raw]) => ["WebApplication", "SoftwareApplication"].includes(JSON.parse(raw.trim())["@type"])), path + ": no unsupported application schema");
  for (const [, script] of html.matchAll(/<script(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/gi)) {
    if (script.trim()) new vm.Script(script, { filename: path });
  }
}
const sitemap = readFileSync("sitemap.xml", "utf8");
for (const path of pages) {
  const loc = "<loc>https://azeemwaseem2020.github.io/" + path + "</loc>";
  const start = sitemap.indexOf(loc);
  assert.notEqual(start, -1, path + ": sitemap URL");
  const close = sitemap.indexOf("</url>", start);
  assert.notEqual(close, -1, path + ": sitemap URL entry closes");
  const entry = sitemap.slice(start, close);
  assert.match(entry, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/, path + ": sitemap includes a valid lastmod date");
}
const amps = readFileSync("amps-to-watts-calculator.html", "utf8");
assert.match(amps, /id=['"]pf['"]/i, "amps-to-watts: power factor input");
assert.match(amps, /real=apparent\*pf/, "amps-to-watts: power factor used");
const kg = readFileSync("kg-to-lb-calculator.html", "utf8");
assert.match(kg, /x<0/, "kg-to-lb: rejects negative mass");
const ellipse = readFileSync("ellipse-area-calculator.html", "utf8");
assert.match(ellipse, /a>0&&b>0/, "ellipse: positive semi-axis validation");

const homepage = readFileSync("index.html", "utf8");
assert.equal((homepage.match(/<h1/gi) || []).length, 1, "homepage: exactly one H1");
assert.doesNotMatch(homepage, /pagead|adsbygoogle|ca-pub-/i, "homepage: no residual advertising loader");
const sharedStyles = readFileSync("styles.css", "utf8");
assert.ok(sharedStyles.includes(".footer-grid a{display:flex;align-items:center;min-height:44px;padding:8px 0;margin:2px 0}"), "footer links: minimum 44px touch height");
assert.ok(sharedStyles.includes(".socials a{width:44px;height:44px;min-width:44px;min-height:44px;"), "social links: 44px touch targets");

console.log("Next-10 calculator quality regression checks: PASS (10 pages)");
