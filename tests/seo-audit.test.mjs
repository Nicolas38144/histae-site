import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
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


test("archiving changed text keeps the old edition and rejects alteration", () => {
  const root = mkdtempSync(join(tmpdir(), "histae-legal-fixture-"));
  const script = fileURLToPath(new URL("../scripts/legal-archive.mjs", import.meta.url));
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: "utf8" });
  try {
    mkdirSync(join(root, "config"), { recursive: true });
    writeFileSync(join(root, "config/site.json"), JSON.stringify({ legalDocuments: { "terms-of-use": { source: "fixture" } } }));
    for (const language of ["fr", "en", "es", "it"]) {
      const directory = join(root, "docs/legal", language === "fr" ? "" : language);
      mkdirSync(directory, { recursive: true });
      writeFileSync(join(directory, "fixture.md"), "# Synthetic " + language + "\r\n");
    }
    assert.equal(run("--append").status, 0);
    const manifest = join(root, "docs/legal/editions/manifest.json");
    const prior = JSON.parse(readFileSync(manifest, "utf8"));
    const old = prior[0];
    const archived = join(root, "docs/legal/editions", old.version, "fr.md");
    assert.equal(readFileSync(archived, "utf8"), "# Synthetic fr\n");
    writeFileSync(join(root, "docs/legal/fixture.md"), "# Synthetic revised\n");
    assert.notEqual(run().status, 0);
    assert.equal(run("--append").status, 0);
    assert.equal(JSON.parse(readFileSync(manifest, "utf8")).length, 2);
    assert(existsSync(archived));
    assert.equal(run().status, 0);
    writeFileSync(archived, "# Altered\n");
    assert.notEqual(run().status, 0);
    writeFileSync(archived, "# Synthetic fr\n");
    const baseline = join(root, "baseline.json");
    writeFileSync(baseline, JSON.stringify(prior));
    const remaining = JSON.parse(readFileSync(manifest, "utf8")).filter(item => item.version !== old.version);
    writeFileSync(manifest, JSON.stringify(remaining));
    assert.notEqual(run("--against", baseline).status, 0);
  } finally {
    // The target was created exclusively by mkdtempSync in this test.
    rmSync(root, { recursive: true, force: true });
  }
});
