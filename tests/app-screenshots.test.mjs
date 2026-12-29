import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import versions from "../config/app-screenshots.json" with { type: "json" };
import site from "../config/site.json" with { type: "json" };
import { screens, screenshotVersion } from "../scripts/app-screenshots.mjs";

test("all localized WebP files match the screenshot cache versions", async () => {
  const root = "public/images/app";
  const expectedFiles = [];
  const computed = {};
  for (const locale of Object.keys(site.locales)) {
    computed[locale] = {};
    for (const screen of screens) {
      const original = path.join(locale, `${screen}.webp`);
      const small = path.join(locale, `${screen}-320.webp`);
      expectedFiles.push(original, small);
      computed[locale][screen] = {
        original: screenshotVersion(await readFile(path.join(root, original))),
        small: screenshotVersion(await readFile(path.join(root, small))),
      };
    }
  }
  const files = await readdir(root, { recursive: true });
  assert.deepEqual(files.filter(file => /\.webp$/i.test(file)).sort(), expectedFiles.sort());
  assert.deepEqual(versions, computed, "Run the screenshot converter to refresh config/app-screenshots.json");
});
