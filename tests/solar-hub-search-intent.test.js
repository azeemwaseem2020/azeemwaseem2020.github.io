import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("solar-calculator-hub.html", "utf8");
const title = page.match(/<title>([^<]+)<\/title>/i)?.[1] || "";
const description = page.match(/<meta name="description" content="([^"]+)"/i)?.[1] || "";
const h1 = page.match(/<h1[^>]*>([\\s\\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, " ").replace(/\\s+/g, " ").trim() || "";

assert.equal(title, "Solar Calculator Pakistan | Panels, Battery & Inverter");
assert.ok(title.length <= 60, "title stays within the practical display target");
assert.ok(description.length >= 110 && description.length <= 160, "search description is concise and descriptive");
assert.match(description, /Pakistan solar system/i);
assert.equal((page.match(/<h1\\b/gi) || []).length, 1, "one clear H1");
assert.match(h1, /Solar Calculator Pakistan/i, "visible H1 matches the page's primary market intent");
assert.match(page, /<meta property="og:title" content="Solar Calculator Pakistan \\| Panels, Battery & Inverter">/i);
assert.match(page, /<meta name="twitter:title" content="Solar Calculator Pakistan \\| Panels, Battery & Inverter">/i);
assert.match(page, /<link rel="canonical" href="https:\\/\\/azeemwaseem2020\\.github\\.io\\/solar-calculator-hub\\.html">/i);

const jsonLd = [...page.matchAll(/<script type="application\\/ld\\+json">([\\s\\S]*?)<\\/script>/gi)].map(([, raw]) => JSON.parse(raw));
const graph = jsonLd.find(x => Array.isArray(x["@graph"]))?.["@graph"] || [];
assert.ok(graph.some(x => x["@type"] === "CollectionPage" && x.name === "Solar Calculator Pakistan Hub"), "CollectionPage schema reflects the updated topic");
assert.ok(graph.some(x => x["@type"] === "ItemList" && x.itemListElement?.some(item => item.url?.endsWith("/solar-panel-calculator.html"))), "hub retains its calculator cluster links");

const sitemap = readFileSync("sitemap.xml", "utf8");
assert.match(sitemap, /<loc>https:\\/\\/azeemwaseem2020\\.github\\.io\\/solar-calculator-hub\\.html<\\/loc><lastmod>2026-12-03<\\/lastmod>/);
