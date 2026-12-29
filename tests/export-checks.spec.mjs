import { test, expect } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import versions from "../config/app-screenshots.json" with { type: "json" };
import { expectedPages, locales, parsePage, retired, verifyPageCsp } from "../scripts/seo-html.mjs";

test("every exported page has exact inline-script hashes and a bounded header", async () => {
  const { policies, fallback } = JSON.parse(await readFile(".generated/security-headers.json", "utf8"));
  const root = path.resolve("out");
  const files = await readdir(root, { recursive: true, withFileTypes: true });
  const pages = files.filter(file => file.isFile() && file.name.endsWith(".html"))
    .map(file => "/" + path.relative(root, path.join(file.parentPath, file.name)).split(path.sep).join("/")).sort();
  expect(pages).toContain("/404.html");
  expect(Object.keys(policies).filter(route => route.endsWith(".html")).sort()).toEqual(pages);
  expect(fallback).toBe(policies["/404.html"]);
  for (const route of pages) {
    const findings = [];
    verifyPageCsp(parsePage(await readFile(`out${route}`, "utf8")), policies[route], message => findings.push(message));
    expect(findings, route).toEqual([]);
    if (route.endsWith("/index.html")) {
      const directory = route.slice(0, -"index.html".length);
      expect(policies[directory], directory).toBe(policies[route]);
      if (directory !== "/") expect(policies[directory.slice(0, -1)]).toBe(policies[route]);
    }
  }
});

test("retired addresses return 404 without redirecting", async ({ request }) => {
  const retiredPaths = ["about", "about/", "about/index.html",
    ...["subscribe", "success", "cancel", "return"].flatMap(kind =>
      [`billing/${kind}`, `billing/${kind}/`, `billing/${kind}/index.html`]),
    "legal/conditions-utilisation/", "legal/politique-confidentialite/",
    "legal/consentement-donnees-sensibles/", "legal/consentement-localisation/"];
  const paths = ["/about", "/about/", ...retiredPaths.filter(path => path.startsWith("billing/")).map(path => `/${path}`), ...["fr", "en", "es", "it"].flatMap(locale =>
    retiredPaths.map(path => `/${locale}/${path}`))];
  for (const route of retired.filter(route => /^guides?(?:\/|$)/.test(route))) {
    paths.push(`/fr/${route}`, `/fr/${route}/`, `/fr/${route}/index.html`);
  }
  for (const path of paths) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(404);
  }
});

test("every legal URL exports a reader without a bundled edition", async ({ request }) => {
  const readers = expectedPages().filter(page => page.routePath.startsWith("legal/"));
  for (const { path: url, routePath } of readers) {
    const response = await request.get(url, { maxRedirects: 0 });
    expect(response.status(), url).toBe(200);
    const html = await response.text();
    expect(html).toContain('data-legal-reader="' + routePath.split("/")[1] + '"');
    expect(html).not.toMatch(/ed-[0-9a-f]{40}/);
    expect(await readdir("out" + url)).not.toContainEqual(expect.stringMatching(/^ed-/));
  }
});

test("the profile demo goes straight to mutual photo sharing and resets both choices", async ({ page }) => {
  await page.goto("/fr/feature/#demo");
  const demo = page.locator("#demo");
  await expect(demo.getByRole("group").getByRole("button")).toHaveCount(2);
  const next = demo.getByRole("button", { name: "Passer aux photos" });
  await next.press("Enter");
  const choices = demo.getByRole("checkbox");
  const portrait = demo.getByRole("img");
  await expect(demo.locator("h3")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(choices.first()).toBeFocused();
  await page.keyboard.press("Space");
  await expect(portrait).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(choices.last()).toBeFocused();
  await page.keyboard.press("Space");
  await expect(portrait).toBeVisible();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Space");
  await expect(portrait).toHaveCount(0);
  await page.keyboard.press("Space");
  await expect(portrait).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(demo.getByRole("button", { name: "Recommencer" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(next).toBeVisible();
  await next.press("Enter");
  await expect(choices.first()).not.toBeChecked();
  await expect(choices.last()).not.toBeChecked();
  await expect(portrait).toHaveCount(0);
});

const previews = {
  "": ["feed"],
  "download/": ["feed", "profile"],
  "pricing/": ["credits"],
  "security/": ["privacy"],
};

for (const [width, height, deviceScaleFactor] of [[375, 667, 2], [1280, 720, 1]]) {
  test.describe(`app previews at ${width} × ${height}`, () => {
    test.use({ viewport: { width, height }, deviceScaleFactor });

    for (const locale of locales) {
      test(`${locale} loads complete localized screens below the header`, async ({ page }) => {
        const { home } = JSON.parse(await readFile(`messages/${locale}/home.json`, "utf8"));
        const { discovery } = JSON.parse(await readFile(`messages/${locale}/discovery.json`, "utf8"));
        const alternatives = {
          feed: `${home.preview.name} — ${home.preview.bio}`,
          profile: `${discovery.name} — ${discovery.bio}`,
          credits: home.screens.credits,
          privacy: home.screens.privacy,
        };
        for (const [route, names] of Object.entries(previews)) {
          await page.goto(`/${locale}/${route}`);
          const images = page.locator(".phone-frame img");
          await expect(images).toHaveCount(names.length);
          if (!route && width === 1280) {
            await expect(page.locator(".app-screenshot")).toBeInViewport({ ratio: 1 });
          }
          for (const [index, name] of names.entries()) {
            const image = images.nth(index);
            await expect(image).toHaveAttribute("alt", alternatives[name]);
            const size = await image.evaluate(async element => {
              element.scrollIntoView({ block: "center", behavior: "instant" });
              await element.decode();
              const { width, height, top } = element.getBoundingClientRect();
              const header = document.querySelector(".site-header").getBoundingClientRect();
              return { width, height, top, headerBottom: header.bottom, src: element.currentSrc };
            });
            const version = versions[locale][name];
            const file = deviceScaleFactor === 2 ? `${name}.webp?v=${version.original}` : `${name}-320.webp?v=${version.small}`;
            expect(size.src).toBe(new URL(`/images/app/${locale}/${file}`, page.url()).href);
            await expect(image).toBeInViewport({ ratio: 1 });
            expect(size.top).toBeGreaterThanOrEqual(size.headerBottom);
            expect(Math.abs(size.height - size.width * 844 / 390)).toBeLessThan(1);
          }
        }
      });
    }
  });
}
