import { createHash } from "node:crypto";
import { test, expect } from "@playwright/test";

type AuditWindow = Window & { blocked: string[]; injected?: boolean };

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as AuditWindow).blocked = [];
    document.addEventListener("securitypolicyviolation", event => (window as unknown as AuditWindow).blocked.push(event.effectiveDirective));
  });
  await page.route("**/api/web/account/**", route => route.fulfill({ status: 401, json: { error: { code: "web_authentication_failed" } } }));
});

test("injected inline scripts and event handlers are blocked", async ({ page }) => {
  const response = await page.goto("/fr/");
  expect(response?.status()).toBe(200);
  expect(response?.headers()["content-security-policy"]).toContain("sha256-");
  await page.locator(".language-trigger").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  expect(await page.evaluate(() => (window as unknown as AuditWindow).blocked)).toEqual([]);
  await page.evaluate(() => {
    const script = document.createElement("script");
    script.textContent = "window.injected = true";
    document.body.append(script);
    const button = document.createElement("button");
    button.setAttribute("onclick", "window.injected = true");
    document.body.append(button);
    button.click();
  });
  await expect.poll(() => page.evaluate(() => (window as unknown as AuditWindow).blocked)).toEqual(
    expect.arrayContaining(["script-src-elem", "script-src-attr"]),
  );
  expect(await page.evaluate(() => (window as unknown as AuditWindow).injected)).toBeUndefined();
});

test("the footer opens data management without breaking the document security policy", async ({ page }) => {
  await page.goto("/fr/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Gérer mes données", exact: true }).click();
  await expect(page).toHaveURL(/\/fr\/account\/data\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Gérer mes données Histae");
  await expect(page.locator("#data-help a[href^='mailto:']")).toBeVisible();
  await expect(page.getByRole("button", { name: "Recevoir un code", exact: true })).toBeEnabled();
  expect(await page.evaluate(() => (window as unknown as AuditWindow).blocked)).toEqual([]);
});

test("verified publications render without loading arbitrary images or HTML", async ({ page }) => {
  const version = "ed-" + "c".repeat(40);
  const markdown = "# Nouvelle publication\n\n![test](https://example.invalid/a.jpg)\n\n<img src='/unexpected' />";
  const sha256 = createHash("sha256").update(markdown).digest("hex");
  await page.route("**/api/public/legal?*", route => {
    const params = new URL(route.request().url()).searchParams;
    expect(Object.fromEntries(params)).toEqual({ slug: "terms-of-use", language: "fr" });
    return route.fulfill({ json: { slug: "terms-of-use", language: "fr", version, markdown, sha256 } });
  });
  await page.goto("/fr/legal/terms-of-use/");
  await expect(page.locator("article h1")).toHaveText("Nouvelle publication");
  await expect(page.locator("article img")).toHaveCount(0);
  const content = page.locator(".legal-content");
  await expect(content.locator(".eyebrow")).toHaveText("Information juridique");
  await expect(content).not.toContainText(version);
  await expect(content).not.toContainText("SHA-256");
  await expect(content).not.toContainText(sha256);
});

test("a pinned URL never substitutes another publication", async ({ page }) => {
  const path = "/fr/legal/terms-of-use/";
  const version = "ed-" + "e".repeat(40);
  const markdown = "# Autre version";
  const sha256 = createHash("sha256").update(markdown).digest("hex");
  await page.route("**" + path + version + "/", async route => {
    const response = await route.fetch({ url: new URL(path, route.request().url()).href });
    return route.fulfill({ response });
  });
  await page.route("**/api/public/legal?*", route => {
    expect(new URL(route.request().url()).searchParams.get("version")).toBe(version);
    return route.fulfill({ json: { slug: "terms-of-use", language: "fr", version: "ed-" + "f".repeat(40), markdown, sha256 } });
  });
  await page.goto(path + version + "/");
  await expect(page.locator("article [role=status]")).toContainText(/indisponible/i);
  await expect(page.locator(".legal-document")).toHaveCount(0);
});

test("a digest mismatch on the general URL never displays legal text", async ({ page }) => {
  await page.route("**/api/public/legal?*", route => route.fulfill({ json: {
    slug: "terms-of-use", language: "fr", version: "ed-" + "f".repeat(40), markdown: "# Texte incorrect", sha256: "0".repeat(64),
  } }));
  await page.goto("/fr/legal/terms-of-use/");
  await expect(page.locator("article [role=status]")).toContainText(/indisponible/i);
  await expect(page.locator(".legal-document")).toHaveCount(0);
});

test("retry after an outage preserves the requested edition and language", async ({ page }) => {
  const path = "/fr/legal/terms-of-use/";
  const version = "ed-" + "a".repeat(40);
  const markdown = "# Texte restauré";
  const sha256 = createHash("sha256").update(markdown).digest("hex");
  await page.route("**" + path + version + "/", async route => {
    const response = await route.fetch({ url: new URL(path, route.request().url()).href });
    return route.fulfill({ response });
  });
  let attempts = 0;
  await page.route("**/api/public/legal?*", route => {
    const params = new URL(route.request().url()).searchParams;
    expect(Object.fromEntries(params)).toEqual({ slug: "terms-of-use", language: "fr", version });
    if (++attempts === 1) return route.fulfill({ status: 503 });
    return route.fulfill({ json: { slug: "terms-of-use", language: "fr", version, markdown, sha256 } });
  });
  await page.goto(path + version + "/");
  await expect(page.locator("article [role=status]")).toContainText(/indisponible/i);
  await expect(page.locator(".legal-document")).toHaveCount(0);
  await page.getByRole("button", { name: "Réessayer" }).click();
  await expect(page.locator("article h1")).toHaveText("Texte restauré");
  expect(attempts).toBe(2);
  await page.locator(".language-trigger").click();
  await expect(page.locator(".language-list a[lang=en]")).toHaveAttribute("href", "/en/legal/terms-of-use/" + version + "/");
});
