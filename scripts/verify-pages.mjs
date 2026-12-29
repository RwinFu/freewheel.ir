// Run after the static export. Inspect the HTML that crawlers actually receive.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { JSDOM } from "jsdom";

const root = new URL("../pages-out/", import.meta.url);
const base = "https://rwinfu.github.io/freewheel.ir/";
const read = (file) => readFileSync(new URL(file, root), "utf8");
const sitemap = new JSDOM(read("sitemap.xml"), { contentType: "text/xml" });
const urls = [...sitemap.window.document.querySelectorAll("loc")].map(el => el.textContent);
const pages = readdirSync(root, { recursive: true })
  .map(file => file.replaceAll("\\", "/"))
  .filter(file => /^(?!404\/|_not-found\/)(.*\/)?index\.html$/.test(file));

assert.ok(pages.length > 0);
assert.deepEqual(urls.sort(), pages.map(file => base + file.slice(0, -10)).sort());
for (const file of pages) {
  const dom = new JSDOM(read(file));
  const doc = dom.window.document;
  const url = base + file.slice(0, -10);
  const meta = name => doc.querySelector(`meta[name="${name}"],meta[property="${name}"]`)?.content;
  assert.equal(doc.querySelectorAll("h1").length, 1, file);
  assert.equal(doc.querySelector('link[rel="canonical"]')?.href, url, file);
  assert.equal(meta("og:url"), url, file);
  assert.ok(meta("description") && meta("og:title"), file);
  assert.equal(meta("og:description"), meta("description"), file);
  assert.equal(meta("twitter:title"), meta("og:title"), file);
  assert.equal(meta("twitter:description"), meta("description"), file);
  for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
    JSON.parse(script.textContent);
  }
  dom.window.close();
}
console.log(`Verified sitemap, headings and metadata on ${pages.length} pages.`);
