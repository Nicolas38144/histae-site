import { parse } from "parse5";
import { SaxesParser } from "saxes";
import site from "../config/site.json" with { type: "json" };
import guides from "../config/guides.json" with { type: "json" };
import { getSeoRoutes, languageAlternates, localePath } from "../lib/seo-routes.ts";

export { site, guides, localePath };
export const locales = Object.keys(site.locales);
export const sitemapUrl = `${site.publicUrl}/sitemap.xml`;
export const retired = ["about", "billing/subscribe", "billing/success", "billing/cancel", "billing/return",
  "legal/conditions-utilisation", "legal/politique-confidentialite", "legal/consentement-donnees-sensibles", "legal/consentement-localisation"];

export function expectedPages({ baseline = false } = {}) {
  const routes = getSeoRoutes(site, guides).filter(route => !baseline || !Object.values(route.paths).some(path => path.startsWith("guides")));
  return routes.flatMap(route => {
    const alternates = route.indexable ? languageAlternates(site, route.paths) : {};
    return Object.entries(route.paths).map(([locale, routePath]) => ({
      locale, routePath, path: localePath(locale, routePath), paths: route.paths,
      url: site.publicUrl + localePath(locale, routePath),
      indexable: route.indexable, alternates, lastModified: route.lastModified?.[locale],
    }));
  });
}

export const attr = (node, name) => node?.attrs?.find(attribute => attribute.name === name)?.value;
export const text = node => node?.value ?? (node?.childNodes ?? []).map(text).join("");
export const tidy = value => (value ?? "").replace(/\s+/gu, " ").trim();
export const directives = value => (value ?? "").toLowerCase().split(/[,\s]+/).filter(Boolean);

export function validateRobots(source, paths, issue) {
  const groups = [];
  const sitemaps = new Set();
  let group = { agents: [], rules: [], hasDirective: false };
  for (const raw of source.split(/\r?\n/)) {
    const [field, ...rest] = raw.split("#", 1)[0].split(":");
    const value = rest.join(":").trim();
    switch (field.trim().toLowerCase()) {
      case "sitemap": sitemaps.add(value); break;
      case "user-agent":
        if (group.hasDirective) group = { agents: [], rules: [], hasDirective: false };
        if (!group.agents.length) groups.push(group);
        group.agents.push(value.toLowerCase());
        break;
      case "allow":
      case "disallow": {
        if (!group.agents.length) break;
        group.hasDirective = true;
        if (!value.startsWith("/")) break;
        const allow = field.trim().toLowerCase() === "allow";
        const terminal = value.endsWith("$");
        const escape = part => part.replace(/[|\\{}()[\]^$+?.]/g, "\\$&");
        const regexp = new RegExp("^" + (terminal ? value.slice(0, -1) : value).split("*").map(escape).join(".*") + (terminal ? "$" : ""));
        group.rules.push({ allow, regexp, length: value.replace(/[\u002a$]/g, "").length });
        break;
      }
      default: break;
    }
  }
  if (!sitemaps.has(sitemapUrl)) issue("robots-txt", "/robots.txt", "missing canonical sitemap");
  for (const agent of ["googlebot", "bingbot"]) {
    const matching = groups.flatMap(({ agents, rules }) => agents.filter(value => value && (value === "*" || agent.startsWith(value)))
      .map(value => ({ specificity: value === "*" ? 0 : value.length, rules })));
    const specificity = Math.max(...matching.map(item => item.specificity));
    const rules = matching.filter(item => item.specificity === specificity).flatMap(item => item.rules)
      .sort((left, right) => right.length - left.length || Number(right.allow) - Number(left.allow));
    for (const path of paths) {
      if (rules.find(rule => rule.regexp.test(path))?.allow === false) issue("robots-txt", path, `blocked for ${agent}`);
    }
  }
}

export function elements(node) {
  return (node?.childNodes ?? []).flatMap(child => [
    ...(child.tagName ? [child] : []),
    ...elements(child),
  ]);
}

export function parsePage(html) {
  const parseErrors = [];
  const document = parse(html, { scriptingEnabled: false, onParseError: error => parseErrors.push(error.code) });
  const nodes = elements(document);
  const root = nodes.find(node => node.tagName === "html");
  const head = elements(nodes.find(node => node.tagName === "head"));
  const mains = nodes.filter(node => node.tagName === "main");
  const main = elements(mains[0]);
  const images = nodes.filter(node => node.tagName === "img");
  const meta = name => head.filter(node => node.tagName === "meta" && (attr(node, "name") === name || attr(node, "property") === name))
    .map(node => tidy(attr(node, "content")));
  const links = nodes.filter(node => node.tagName === "a" && attr(node, "href") !== undefined);
  const alternates = head.filter(node => node.tagName === "link" && attr(node, "rel") === "alternate" && attr(node, "hreflang"))
    .map(node => [attr(node, "hreflang"), attr(node, "href")]);
  const canonicals = head.filter(node => node.tagName === "link" && attr(node, "rel") === "canonical").map(node => attr(node, "href"));
  const titles = head.filter(node => node.tagName === "title").map(node => tidy(text(node)));
  const robots = meta("robots").flatMap(directives);
  const scripts = nodes.filter(node => node.tagName === "script");
  const initialAssets = [
    ...scripts.map(node => attr(node, "src")),
    ...head.filter(node => node.tagName === "link" && ["stylesheet", "preload"].includes(attr(node, "rel"))).map(node => attr(node, "href")),
  ].filter(Boolean);
  const assets = [
    ...initialAssets,
    ...head.filter(node => node.tagName === "link" && ["icon", "apple-touch-icon", "manifest"].includes(attr(node, "rel")))
      .map(node => attr(node, "href")),
    ...images.flatMap(node => [attr(node, "src"), ...tidy(attr(node, "srcset")).split(/,\s*/).map(candidate => candidate.split(/\s+/)[0])]),
    ...meta("og:image"), ...meta("twitter:image"),
  ].filter(Boolean);
  return { nodes, parseErrors, root, mains, main, images, meta, links, alternates, canonicals, titles,
    robots, assets, initialAssets, ids: new Set(nodes.map(node => attr(node, "id")).filter(Boolean)),
    jsonLd: scripts.filter(node => attr(node, "type") === "application/ld+json").map(text) };
}

export function validatePage(page, expected, issue) {
  const { url, locale, indexable, alternates } = expected;
  const must = (condition, code, message) => { if (!condition) issue(code, message); };
  must(page.parseErrors.length === 0, "html", page.parseErrors.join(", "));
  must(attr(page.root, "lang") === locale, "lang", `expected lang ${locale}`);
  must(page.mains.length === 1 && page.main.filter(node => node.tagName === "h1" && tidy(text(node))).length === 1,
    "heading", "expected one main and one non-empty main H1");
  must(page.titles.length === 1 && page.titles[0], "title", "expected one non-empty title");
  must(page.meta("description").length === 1 && page.meta("description")[0], "description", "expected one non-empty description");
  must(page.canonicals.length === 1 && page.canonicals[0] === url, "canonical", `expected only ${url}`);
  must(page.robots.includes(indexable ? "index" : "noindex") && page.robots.includes("follow")
    && !page.robots.includes(indexable ? "noindex" : "index") && !page.robots.includes("nofollow")
    && !page.robots.includes("none"), "robots", "conflicting or missing directives");
  must(Object.entries(alternates).length === page.alternates.length && new Set(page.alternates.map(([language]) => language)).size === page.alternates.length
    && page.alternates.every(([language, href]) => alternates[language] === href), "hreflang", "alternates differ from the indexable translations");
  if (indexable) {
    for (const key of ["og:title", "og:description", "og:type", "og:url", "og:site_name", "og:locale",
      "og:image", "og:image:width", "og:image:height", "og:image:alt", "twitter:card", "twitter:title", "twitter:description", "twitter:image", "twitter:image:alt"]) {
      must(page.meta(key).length === 1 && page.meta(key)[0], "social", `missing or duplicate ${key}`);
    }
    if (page.meta("og:url")[0]) must(page.meta("og:url")[0] === url, "social", "og:url differs from canonical");
    const expectedSocialLocales = Object.keys(expected.paths).filter(language => language !== locale).map(language => site.locales[language].openGraph);
    must(page.meta("og:locale")[0] === site.locales[locale].openGraph
      && [...page.meta("og:locale:alternate")].sort().join() === expectedSocialLocales.sort().join(), "social", "Open Graph locales differ from translations");
  }
  for (const source of page.jsonLd) {
    try {
      const value = JSON.parse(source);
      must(value["@context"] === "https://schema.org" && Array.isArray(value["@graph"]) && value["@graph"].length > 0
        && value["@graph"].every(item => item["@type"] && new URL(item["@id"]).origin === site.publicUrl),
      "json-ld", "expected a Schema.org graph with stable site identifiers");
      must(new Set(value["@graph"].map(item => item["@id"])).size === value["@graph"].length, "json-ld", "duplicate graph identifier");
    } catch (error) {
      issue("json-ld", error.message);
    }
  }
}

export function parseSitemap(xml) {
  const sitemapNs = "http://www.sitemaps.org/schemas/sitemap/0.9";
  const xhtmlNs = "http://www.w3.org/1999/xhtml";
  const parser = new SaxesParser({ xmlns: true });
  const rows = [];
  const stack = [];
  let url;
  let value = "";
  parser.on("opentag", tag => {
    const parent = stack.at(-1);
    stack.push(tag.local);
    if (!parent && tag.local === "urlset" && tag.uri === sitemapNs) return;
    if (parent === "urlset" && tag.local === "url" && tag.uri === sitemapNs) {
      url = { alternates: [] };
      return;
    }
    if (parent === "url" && ["loc", "lastmod", "changefreq", "priority"].includes(tag.local) && tag.uri === sitemapNs) {
      if (Object.hasOwn(url, tag.local)) throw new Error(`Duplicate sitemap element ${tag.local}`);
      value = "";
      return;
    }
    if (parent === "url" && tag.local === "link" && tag.uri === xhtmlNs && tag.attributes.rel?.value === "alternate") {
      url.alternates.push([tag.attributes.hreflang?.value, tag.attributes.href?.value]);
      return;
    }
    throw new Error(`Unexpected sitemap element ${tag.name}`);
  });
  parser.on("text", chunk => { value += chunk; });
  parser.on("closetag", tag => {
    if (["loc", "lastmod", "changefreq", "priority"].includes(tag.local)) url[tag.local] = value.trim();
    if (tag.local === "url") rows.push(url);
    stack.pop();
  });
  parser.write(xml).close();
  return rows;
}

export function validateSitemap(xml, expected, issue) {
  const urls = new Map(expected.filter(page => page.indexable).map(page => [page.url, page]));
  const visited = new Set();
  for (const row of parseSitemap(xml)) {
    const page = urls.get(row.loc);
    if (!page || visited.has(row.loc)) issue("sitemap", row.loc, "unlisted, duplicate or non-indexable URL");
    if (!page) continue;
    visited.add(row.loc);
    if (row.alternates.length !== Object.keys(page.alternates).length || row.alternates.some(([language, href]) => page.alternates[language] !== href)
      || new Set(row.alternates.map(([language]) => language)).size !== row.alternates.length) {
      issue("sitemap-hreflang", row.loc, "sitemap translations differ from HTML policy");
    }
    if (row.lastmod !== page.lastModified || row.priority || row.changefreq) {
      issue("sitemap-fields", row.loc, "unexpected dates or obsolete fields");
    }
  }
  for (const url of urls.keys()) if (!visited.has(url)) issue("sitemap", url, "missing canonical URL");
  return visited.size;
}
