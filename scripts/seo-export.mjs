import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import {
  attr, directives, elements, expectedPages, internalUrl, localePath, locales, parsePage, retired, site,
  text, tidy, validateImageAlternatives, validatePage, validateRobots, validateSitemap, verifyInternalLinks,
} from "./seo-html.mjs";

function assetPath(value, base) {
  const url = internalUrl(value, base);
  return url ? decodeURIComponent(url.pathname) : undefined;
}

async function validateTranslations(issue) {
  const files = await readdir("messages/fr");
  function collect(value, key = "") {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return Object.entries(value).flatMap(([name, child]) => collect(child, key ? `${key}.${name}` : name));
    }
    return [[key, Array.isArray(value) ? "array" : typeof value, value === ""]];
  }
  for (const file of files.filter(value => value.endsWith(".json"))) {
    const reference = collect(JSON.parse(await readFile(`messages/fr/${file}`, "utf8")));
    const keys = new Map(reference.map(([key, type]) => [key, type]));
    for (const locale of locales) {
      const location = `messages/${locale}/${file}`;
      const shape = collect(JSON.parse(await readFile(location, "utf8")));
      for (const [key, type, empty] of shape) {
        if (keys.get(key) !== type || empty) issue("translation", location, `missing, empty or unexpected value at ${key}`);
      }
      const translated = new Set(shape.map(([key]) => key));
      for (const key of keys.keys()) if (!translated.has(key)) issue("translation", location, `missing key ${key}`);
    }
  }
}

export async function auditExport(directory = "out") {
  const issues = [];
  const addIssue = (code, location, message, severity = "error") => issues.push({ severity, code, location, message });
  const expected = expectedPages();
  const expectedPaths = new Set(expected.map(page => page.path));
  if (expectedPaths.size !== expected.length) addIssue("routes", "config", "duplicate canonical paths");
  const root = path.resolve(directory);
  const filenames = (await readdir(root, { recursive: true, withFileTypes: true }))
    .filter(entry => entry.isFile()).map(entry => path.join(entry.parentPath, entry.name));
  const files = new Map(filenames.map(file => [`/${path.relative(root, file).split(path.sep).join("/")}`, file]));
  const pages = new Map();
  for (const definition of expected) {
    const file = files.get(`${definition.path}index.html`);
    if (!file) {
      addIssue("missing-page", definition.path, "missing exported index.html");
      continue;
    }
    const html = await readFile(file, "utf8");
    pages.set(definition.path, { expected: definition, page: parsePage(html), html });
  }
  const expectedFiles = new Set([...expectedPaths].map(pathname => `${pathname}index.html`));
  for (const relativePath of files.keys()) {
    if (/^\/[a-z]{2}\/.*\.html$/.test(relativePath) && !expectedFiles.has(relativePath)) {
      addIssue("unexpected-page", relativePath, "localized HTML is outside the publication manifest");
    }
  }
  for (const locale of ["", ...locales]) {
    for (const route of retired) {
      const prefix = `/${locale ? `${locale}/` : ""}${route}`;
      if (files.has(`${prefix}/index.html`) || files.has(`${prefix}.html`)) addIssue("retired", prefix, "retired route is exported");
    }
  }

  const compressed = new Map();
  const measures = {};
  const graph = new Map();
  const unique = { title: new Map(), description: new Map() };
  for (const [pathname, { expected: definition, page, html }] of pages) {
    const error = (code, message) => addIssue(code, pathname, message);
    validatePage(page, definition, error);
    graph.set(pathname, verifyInternalLinks(page, definition, pages, target => files.has(target) && !target.endsWith(".html"), error));
    const languageDialog = page.nodes.find(node => node.tagName === "dialog" && attr(node, "id") === "language-dialog");
    const languageLinks = elements(languageDialog).filter(node => node.tagName === "a");
    if (languageLinks.length !== locales.length) error("language-selector", "expected exactly one link per language in the dialog");
    for (const locale of locales) {
      const target = localePath(locale, definition.paths[locale] ?? "");
      const links = languageLinks.filter(node => attr(node, "lang") === locale);
      if (links.length !== 1 || attr(links[0], "href") !== target) error("language-selector", `expected ${locale} destination ${target}`);
    }
    const nav = page.nodes.find(node => attr(node, "id") === "site-navigation");
    const footer = page.nodes.find(node => node.tagName === "footer");
    const hrefs = node => new Set(elements(node).filter(child => child.tagName === "a").map(child => attr(child, "href")));
    const faq = localePath(definition.locale, site.routes.faq.path);
    const footerLinks = hrefs(footer);
    if (!nav || !footer || hrefs(nav).has(faq)) error("navigation", "main navigation, footer or FAQ placement is invalid");
    for (const route of [site.routes.faq.path, site.policyPages.childSafety.path, site.accountPages.data.path,
      ...Object.keys(site.legalDocuments).map(key => `legal/${key}`)]) {
      if (!footerLinks.has(localePath(definition.locale, route))) error("footer-link", route);
    }
    if (definition.routePath.startsWith("legal/")) {
      if (!page.main.some(node => node.tagName === "article" && attr(node, "lang") === definition.locale)) error("legal", "missing translated article");
      const [, slug, version] = definition.routePath.split("/");
      if (!version && !page.main.some(node => attr(node, "data-legal-reader") === slug)) error("legal", "missing published document reader");
      if (version && slug === "privacy-policy" && !page.main.some(node => node.tagName === "table")) error("legal", "missing archived privacy table");
    }
    if (definition.routePath === site.accountPages.data.path && page.meta("referrer")[0] !== "no-referrer") error("privacy", "missing no-referrer");
    if (page.main.filter(node => !["script", "style"].includes(node.tagName)).every(node => !tidy(text(node)))) error("content", "empty initial HTML");
    for (const image of page.images) {
      if (![attr(image, "width"), attr(image, "height")].every(value => Number(value) > 0)) error("image-size", attr(image, "src"));
    }
    for (const asset of new Set(page.assets)) {
      const name = assetPath(asset, definition.url);
      if (name && !files.has(name)) error("missing-asset", name);
    }
    let headingLevel = 0;
    for (const heading of page.main.filter(node => /^h[1-6]$/.test(node.tagName))) {
      const level = Number(heading.tagName.slice(1));
      if (headingLevel && level > headingLevel + 1) addIssue("heading-level", pathname, `${heading.tagName}: ${tidy(text(heading))}`, "warning");
      headingLevel = level;
    }
    if (definition.indexable) {
      for (const [key, value] of [["title", page.titles[0]], ["description", page.meta("description")[0]]]) {
        if (!value) continue;
        const existing = unique[key].get(value.toLowerCase());
        if (existing) error(`duplicate-${key}`, existing);
        unique[key].set(value.toLowerCase(), pathname);
      }
      if ((page.titles[0]?.length ?? 0) > 75) addIssue("title-length", pathname, `${page.titles[0].length} characters`, "warning");
    }
    const assets = [...new Set(page.initialAssets.map(value => assetPath(value, definition.url)))].filter(name => files.has(name));
    let jsGzipBytes = 0;
    let cssGzipBytes = 0;
    for (const asset of assets) {
      if (!/\.(?:js|css)$/.test(asset)) continue;
      if (!compressed.has(asset)) compressed.set(asset, gzipSync(await readFile(files.get(asset))).length);
      if (asset.endsWith(".js")) jsGzipBytes += compressed.get(asset);
      else cssGzipBytes += compressed.get(asset);
    }
    const social = page.meta("og:image")[0];
    const socialFile = social && files.get(assetPath(social, definition.url));
    measures[pathname] = {
      htmlGzipBytes: gzipSync(html).length, jsGzipBytes, cssGzipBytes,
      socialImageBytes: socialFile ? (await readFile(socialFile)).length : 0,
    };
    if (jsGzipBytes > 200 * 1024) addIssue("js-budget", pathname, `${jsGzipBytes} gzip bytes`, "warning");
  }

  const depth = new Map(locales.map(locale => [localePath(locale, ""), 0]));
  for (const [current, distance] of depth) {
    for (const target of graph.get(current) ?? []) if (!depth.has(target)) depth.set(target, distance + 1);
  }
  for (const page of expected) if (page.indexable && !depth.has(page.path)) addIssue("orphan", page.path, "unreachable from localized homepages");
  const sitemapEntries = validateSitemap(await readFile(path.join(root, "sitemap.xml"), "utf8"), expected, addIssue);
  const robots = await readFile(path.join(root, "robots.txt"), "utf8");
  validateRobots(robots, [...expectedPaths, "/sitemap.xml", ...[...files.keys()].filter(name => /^\/(?:_next\/static|images|branding)\//.test(name))], addIssue);
  for (const [file, fallback] of [["index.html", "language chooser"], ["404.html", "not-found page"]]) {
    const document = parsePage(await readFile(path.join(root, file), "utf8"));
    validateImageAlternatives(document, (code, message) => addIssue(code, file, message));
    if (!directives(document.meta("robots").join(",")).includes("noindex")
      || !locales.every(locale => document.links.some(link => attr(link, "lang") === locale && attr(link, "href") === localePath(locale, "")))) {
      addIssue("fallback", file, `${fallback} must link to every language and be noindex`);
    }
  }
  await validateTranslations(addIssue);
  return {
    localizedPages: pages.size,
    sitemapEntries,
    maxDepth: Math.max(...depth.values()),
    issues,
    measures,
  };
}

export function printReport(result) {
  const errors = result.issues.filter(issue => issue.severity === "error");
  const warnings = result.issues.filter(issue => issue.severity === "warning");
  console.log(`SEO export: ${result.localizedPages} localized pages, ${result.sitemapEntries} sitemap URLs, ${errors.length} errors, ${warnings.length} warnings.`);
  for (const [key, group] of Object.entries(Object.groupBy(result.issues, issue => `${issue.severity} ${issue.code}`))) {
    console.log(`${key} (${group.length}): ${group.slice(0, 4).map(({ location, message }) => `${location} ${message}`).join(" | ")}`);
  }
  return errors.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const json = args.indexOf("--json");
  const directory = args[0] && !args[0].startsWith("--") ? args[0] : "out";
  const result = await auditExport(directory);
  if (json >= 0) await writeFile(args[json + 1], JSON.stringify(result, null, 2) + "\n");
  if (printReport(result) && !args.includes("--report-only")) process.exitCode = 1;
}
