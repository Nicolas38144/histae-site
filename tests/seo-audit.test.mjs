import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import {
  expectedPages, parsePage, sitemapUrl, validatePage, validateRobots, validateSitemap, verifyInternalLinks, verifyPageCsp,
} from "../scripts/seo-html.mjs";

const pages = expectedPages();
const pricing = pages.find(page => page.path === "/fr/pricing/");
const guide = pages.find(page => page.path === "/fr/guides/slow-dating/");
const html = (head, main) => `<!doctype html><html lang="fr"><head>${head}</head><body><main>${main}</main></body></html>`;

test("the HTML audit catches crawler-specific noindex and a second empty heading", () => {
  const page = parsePage(html(
    '<meta name="ROBOTS" content="index, follow"><meta name="Googlebot" content="noindex">',
    '<h1 id="page-title">Tarifs</h1><h1></h1><p id="page-title">Offres</p>',
  ));
  const issues = [];
  validatePage(page, pricing, (code, message) => issues.push({ code, message }));
  assert(issues.some(issue => issue.code === "robots" && issue.message.includes("googlebot")));
  assert(issues.some(issue => issue.code === "heading"));
  assert(issues.some(issue => issue.code === "html-id"));
});

test("the link audit catches unknown destinations, wrong languages and invalid fragments", () => {
  const english = pages.find(page => page.path === "/en/pricing/");
  const page = parsePage(html("", '<h1>Tarifs</h1><a href="/en/pricing/#absent">English</a><a href="/fr/retired/">Old</a><a href="/fr/pricing/#%ZZ">Broken</a>'));
  const destinations = new Map([
    [english.path, { expected: english, page: parsePage(html("", "<h1>Pricing</h1>")) }],
    [pricing.path, { expected: pricing, page }],
  ]);
  const findings = [];
  verifyInternalLinks(page, pricing, destinations, () => false, code => findings.push(code));
  assert.deepEqual(findings, ["cross-language-link", "broken-fragment", "broken-link", "invalid-link"]);
});

test("the XML audit rejects noindex URLs, duplicate entries and empty obsolete fields", () => {
  const findings = [];
  validateSitemap(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url><loc>${pricing.url}</loc><priority/></url>
    <url><loc>${pricing.url}</loc></url>
    <url><loc>https://www.histae.com/fr/account/data/</loc></url>
    </urlset>`, [pricing], code => findings.push(code));
  assert.equal(findings.filter(code => code === "sitemap").length, 2);
  assert(findings.includes("sitemap-fields"));
});

test("a syntactically valid graph cannot replace the article and its breadcrumbs", () => {
  const page = parsePage(html("", '<h1>Slow dating</h1><script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebPage","@id":"https://www.histae.com/fr/#fake"}]}</script>'));
  const findings = [];
  validatePage(page, guide, (code, message) => { if (code === "json-ld") findings.push(message); });
  assert.equal(findings.length, 2);
});

test("the delivered CSP must contain exactly the expected inline hashes and no override", () => {
  const inline = "window.ready = true";
  const hash = createHash("sha256").update(inline).digest("base64");
  const page = parsePage(html("", `<script>${inline}</script><script src="/client.js"></script>`));
  const valid = `default-src 'self'; script-src 'self' 'sha256-${hash}'; script-src-attr 'none'; frame-ancestors 'none'; object-src 'none'`;
  const verify = policy => {
    const findings = [];
    verifyPageCsp(page, policy, message => findings.push(message));
    return findings;
  };
  assert.deepEqual(verify(valid), []);
  assert.equal(verify(valid.replace(hash, "unrelated")).length, 1);
  assert.equal(verify(`${valid}; SCRIPT-SRC-ELEM 'unsafe-inline'`).length, 1);
  assert.equal(verify(null).length, 1);
});

test("robots scopes protect search crawlers from unrelated agent policy", () => {
  const findings = [];
  validateRobots(`User-agent: Googlebot
Disallow:

User-agent: CCBot
Disallow: /

User-agent: *
Disallow: /fr/*
Allow: /fr/guides/$
Sitemap: ${sitemapUrl}`, ["/fr/guides/", "/fr/guides/test/"], (...args) => findings.push(args));
  assert.deepEqual(findings, [["robots-txt", "/fr/guides/test/", "blocked for bingbot"]]);
});
