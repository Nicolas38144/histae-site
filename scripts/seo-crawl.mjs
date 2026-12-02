import { writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import {
  attr, directives, expectedPages, internalUrl, localePath, locales, parsePage, retired, site, validatePage, validateRobots,
  validateSitemap, verifyInternalLinks, verifyPageCsp,
} from "./seo-html.mjs";

const argumentsList = process.argv.slice(2);
const base = new URL(argumentsList.find(parameter => !parameter.startsWith("--")) ?? site.publicUrl);
if (!["http:", "https:"].includes(base.protocol) || base.username || base.password || base.pathname !== "/" || base.search || base.hash) {
  throw new Error("Provide an HTTP(S) origin, such as https://www.histae.com");
}
const baseline = argumentsList.includes("--baseline");
const expected = expectedPages({ baseline });
const expectedPaths = new Set(expected.map(page => page.path));
const issues = [];
const redirects = [];
const documents = new Map();
const resources = new Set();
const rewrittenEmailPages = [];
const issue = (code, location, message) => issues.push({ code, location, message });
const userAgent = "Histae SEO verification/1.0";
const isProduction = base.origin === site.publicUrl;

async function request(location, consume = true, headers = {}) {
  const url = new URL(location, base);
  try {
    const response = await fetch(url, {
      redirect: "manual", signal: AbortSignal.timeout(8000), headers: { "User-Agent": userAgent, ...headers },
    });
    const body = consume ? await response.text() : undefined;
    if (!consume) await response.body?.cancel();
    return { status: response.status, headers: response.headers, body };
  } catch (error) {
    issue("http", url.href, error.message);
    return { status: 0, headers: new Headers(), body: "" };
  }
}

async function batches(entries, action) {
  for (let offset = 0; offset < entries.length; offset += 3) {
    await Promise.all(entries.slice(offset, offset + 3).map(action));
    if (offset + 3 < entries.length) await delay(120);
  }
}

async function checkStatus(location, code) {
  const response = await request(location, false);
  if (response.status !== code) issue("status", location, `expected ${code}, received ${response.status}`);
}

async function checkRedirect(source, destination, statusCodes, headers = {}) {
  const result = await request(source, false, headers);
  const location = result.headers.get("location");
  let target = null;
  if (location) {
    try { target = new URL(location, new URL(source, base)).href; }
    catch { issue("redirect", source, `invalid Location: ${location}`); }
  }
  const expectedTarget = new URL(destination, base).href;
  redirects.push({ source, status: result.status, target });
  if (!statusCodes.includes(result.status) || target !== expectedTarget) {
    issue("redirect", source, `expected ${statusCodes.join("/")} → ${expectedTarget}; received ${result.status} → ${target}`);
  }
  return result.headers;
}

await batches(expected, async definition => {
  const location = definition.path;
  const result = await request(location);
  if (result.status !== 200 || !result.headers.get("content-type")?.includes("text/html")) {
    issue("page-http", location, `expected 200 HTML, received ${result.status}`);
    return;
  }
  const parsed = parsePage(result.body);
  documents.set(location, { expected: definition, page: parsed });
  validatePage(parsed, definition, (code, message) => issue(code, location, message));
  const robots = directives(result.headers.get("x-robots-tag"));
  if (definition.indexable && robots.some(value => ["noindex", "nofollow", "none"].includes(value))) issue("x-robots-tag", location, "indexable page restricted by HTTP header");
  if (result.headers.get("x-content-type-options") !== "nosniff") issue("response-headers", location, "missing MIME protection");
  if (!directives(result.headers.get("cache-control")).includes("no-transform")) issue("html-transform", location, "HTML is missing no-transform");
  verifyPageCsp(parsed, result.headers.get("content-security-policy"), message => issue("csp", location, message));
  if (definition.routePath === site.accountPages.data.path &&
    (!robots.includes("noindex") || !result.headers.get("cache-control")?.includes("no-store") || result.headers.get("referrer-policy") !== "no-referrer")) {
    issue("account-headers", location, "expected noindex, no-store and no-referrer");
  }
  for (const asset of parsed.assets) {
    try {
      const url = internalUrl(asset, definition.url);
      if (url) resources.add(url.pathname + url.search);
    } catch (error) {
      issue("resource", location, `${asset} (${error.message})`);
    }
  }
});

for (const [location, { expected: definition, page }] of documents) {
  let emailWasRewritten = false;
  verifyInternalLinks(page, definition, documents, pathname => {
    if (pathname === "/cdn-cgi/l/email-protection") {
      emailWasRewritten = true;
      return true;
    }
    if (!/\.(?:pdf|txt|xml|png|jpe?g|webp|svg|zip)$/i.test(pathname)) return false;
    resources.add(pathname);
    return true;
  }, (code, message) => issue(code, location, message));
  if (emailWasRewritten) rewrittenEmailPages.push(location);
}
if (rewrittenEmailPages.length) issue("edge-email", "/cdn-cgi/l/email-protection",
  `the CDN rewrote contact links on ${rewrittenEmailPages.length} pages. These links require JavaScript`);

const sitemap = await request("/sitemap.xml");
let sitemapEntries = 0;
try {
  if (sitemap.status !== 200 || !sitemap.headers.get("content-type")?.includes("xml")) throw new Error(`expected 200 XML, received ${sitemap.status}`);
  sitemapEntries = validateSitemap(sitemap.body, expected, issue);
} catch (error) {
  issue("sitemap", "/sitemap.xml", error.message);
}
const robots = await request("/robots.txt");
if (robots.status !== 200 || !robots.headers.get("content-type")?.includes("text/plain")) issue("robots-txt", "/robots.txt", "expected 200 text/plain");
validateRobots(robots.body, [...expectedPaths, "/sitemap.xml", ...resources], issue);

const query = "?utm_source=seo-check&ref=example";
for (const locale of locales) {
  const target = localePath(locale, "") + query;
  const headers = await checkRedirect("/" + query, target, [302], { "Accept-Language": `${locale};q=0.9` });
  if (!headers.get("vary")?.toLowerCase().includes("accept-language") || !headers.get("cache-control")?.includes("no-store")) {
    issue("language-redirect-cache", "/", "expected Vary: Accept-Language and no-store");
  }
}
await checkRedirect("/", "/fr/", [302]);
await checkRedirect("/", "/it/", [302], { "Accept-Language": "en;q=0, it;q=1" });
await checkRedirect("/", "/es/", [302], { "Accept-Language": "de-DE, ES-mx;q=0.8" });
await checkRedirect("/index.html" + query, "/fr/" + query, [302]);
await checkRedirect("/fr" + query, "/fr/" + query, [301, 308]);
await checkRedirect("/fr/index.html" + query, "/fr/" + query, [301, 308]);
await checkRedirect("/fr/index.html/" + query, "/fr/" + query, [301, 308]);
const tracked = await request("/fr/" + query);
if (tracked.status !== 200 || parsePage(tracked.body).canonicals.join() !== `${site.publicUrl}/fr/`) {
  issue("tracking-canonical", "/fr/" + query, "tracking parameters appear in canonical or page is unavailable");
}
if (isProduction) {
  const original = base.hostname.replace(/^www\./, "");
  for (const origin of [`http://${original}`, `https://${original}`, `http://${base.hostname}`]) {
    await checkRedirect(`${origin}/fr/${query}`, `${site.publicUrl}/fr/${query}`, [301, 308]);
  }
}

const missing = await request("/fr/seo-url-inexistante/");
const notFoundPage = parsePage(missing.body);
if (missing.status !== 404 || !notFoundPage.robots.includes("noindex") ||
  !locales.every(locale => notFoundPage.links.some(anchor => attr(anchor, "href") === localePath(locale, "")))) {
  issue("not-found", "/fr/seo-url-inexistante/", "expected 404 with noindex and language recovery links");
}
const retiredLocations = locales.flatMap(locale => retired.map(route => localePath(locale, route)));
retiredLocations.push("/about", "/billing/subscribe/", "/fr/about/index.html",
  "/404.html", "/404/", "/404/index.html", "/_not-found/", "/_not-found/index.html");
if (!baseline) for (const locale of locales) if (!expectedPaths.has(localePath(locale, "guides"))) retiredLocations.push(localePath(locale, "guides"));
await batches(retiredLocations, location => checkStatus(location, 404));

resources.add("/branding/favicon.png");
const checkedResources = [...resources].sort();
await batches(checkedResources, async location => {
  const result = await request(location, false);
  const contentType = result.headers.get("content-type") ?? "";
  const extension = new URL(location, base).pathname.split(".").at(-1);
  const matchesType = { js: /javascript/, css: /^text\/css/, jpg: /^image\/jpeg/, png: /^image\/png/, webp: /^image\/webp/, svg: /^image\/svg\+xml/ };
  if (result.status !== 200 || (matchesType[extension] && !matchesType[extension].test(contentType))) {
    issue("resource", location, `received ${result.status} ${contentType}`);
  }
  if (location.startsWith("/_next/static/") && !result.headers.get("cache-control")?.includes("immutable")) {
    issue("resource-cache", location, "versioned page asset is missing immutable caching");
  }
});

const report = { base: base.origin, pages: documents.size, sitemapEntries, resources: checkedResources.length, redirects, issues };
console.log(`${report.base}: ${report.pages} HTML pages, ${sitemapEntries} sitemap URLs, ${report.resources} sample resources, ${issues.length} findings.`);
for (const [code, group] of Object.entries(Object.groupBy(issues, item => item.code))) {
  console.log(`${code} (${group.length}): ${group.slice(0, 3).map(item => `${item.location} ${item.message}`).join(" | ")}`);
}
const json = argumentsList.find(argument => argument.startsWith("--json="));
if (json) await writeFile(json.slice("--json=".length), JSON.stringify(report, null, 2) + "\n");
if (issues.length) process.exitCode = 1;
