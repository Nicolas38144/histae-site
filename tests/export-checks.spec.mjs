import { test, expect } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { expectedPages, parsePage, retired, verifyPageCsp } from "../scripts/seo-html.mjs";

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
  await next.click();
  const choices = demo.getByRole("checkbox");
  const portrait = demo.getByRole("img");
  await choices.first().check();
  await expect(portrait).toHaveCount(0);
  await choices.last().check();
  await expect(portrait).toBeVisible();
  await demo.getByRole("button", { name: "Recommencer" }).click();
  await next.click();
  await expect(choices.first()).not.toBeChecked();
  await expect(choices.last()).not.toBeChecked();
});

test("app previews preserve the entire phone screen below the site header", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/fr/");
  await expect(page.locator(".app-screenshot")).toBeInViewport({ ratio: 1 });

  await page.setViewportSize({ width: 375, height: 667 });
  for (const [route, count] of [["", 1], ["download/", 2], ["pricing/", 1], ["security/", 1]]) {
    await page.goto("/fr/" + route);
    const screens = page.locator(".phone-frame img");
    await expect(screens).toHaveCount(count);
    for (const screen of await screens.all()) {
      const { width, height, available } = await screen.evaluate(async image => {
        image.scrollIntoView({ block: "center", behavior: "instant" });
        await image.decode();
        const { width, height } = image.getBoundingClientRect();
        return { width, height, available: innerHeight - document.querySelector(".site-header").offsetHeight };
      });
      expect(height).toBeLessThanOrEqual(available);
      expect(Math.abs(height - width * 844 / 390)).toBeLessThan(1);
    }
  }
});
