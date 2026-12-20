import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import {
  expectedPages, parsePage, sitemapUrl, validateImageAlternatives, validatePage, validateRobots, validateSitemap, verifyInternalLinks, verifyPageCsp,
} from "../scripts/seo-html.mjs";

const pages = expectedPages();
const pricing = pages.find(page => page.path === "/fr/pricing/");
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

test("images need an alt attribute and decorative images can use an empty alternative", () => {
  const page = parsePage(html("", `<img src="/missing.webp"><img src="/photo.webp" alt=" ">
    <img src="/brand.svg" alt=""><img src="/profile.webp" alt="Profil de démonstration">`));
  const findings = [];
  validateImageAlternatives(page, (...issue) => findings.push(issue));
  assert.deepEqual(findings, [["image-alt", "/missing.webp"], ["image-alt", "/photo.webp"]]);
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
Allow: /fr/security/$
Sitemap: ${sitemapUrl}`, ["/fr/security/", "/fr/security/test/"], (...args) => findings.push(args));
  assert.deepEqual(findings, [["robots-txt", "/fr/security/test/", "blocked for bingbot"]]);
});


test("migration archives are read-only and reject alteration and removal", () => {
  const root = mkdtempSync(join(tmpdir(), "histae-legal-fixture-"));
  const script = fileURLToPath(new URL("../scripts/legal-archive.mjs", import.meta.url));
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: "utf8" });
  try {
    cpSync("config/site.json", join(root, "config/site.json"));
    cpSync("docs/legal/editions", join(root, "docs/legal/editions"), { recursive: true });
    const manifest = join(root, "docs/legal/editions/manifest.json");
    const baseline = join(root, "baseline.json");
    cpSync(manifest, baseline);
    assert.equal(run("--against", baseline).status, 0);
    assert.notEqual(run("--append").status, 0);
    const [old, ...remaining] = JSON.parse(readFileSync(manifest, "utf8"));
    const archived = join(root, "docs/legal/editions", old.version, "fr.md");
    const original = readFileSync(archived);
    writeFileSync(archived, "# Altered text");
    assert.notEqual(run().status, 0);
    writeFileSync(archived, original);
    writeFileSync(manifest, JSON.stringify(remaining));
    assert.notEqual(run("--against", baseline).status, 0);
  } finally {
    // The target was created exclusively by mkdtempSync in this test.
    rmSync(root, { recursive: true, force: true });
  }
});
