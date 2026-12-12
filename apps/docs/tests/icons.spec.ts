import { expect, test } from "@playwright/test";

test("icons can be filtered and exported as Solid or standalone SVG", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", {
    value: { writeText: async (text: string) => { document.body.dataset.clip = text; } },
  }));
  await page.goto("/icons/");
  const grid = page.locator("[data-collection]:visible");
  await expect(grid.locator("[data-glyph]")).toHaveCount(12);
  const ids = await grid.locator("defs > *").evaluateAll(nodes => nodes.map(n => n.id));
  expect(new Set(ids).size).toBe(ids.length);
  await grid.locator("[data-copy=svg]").first().click();
  await expect(page.locator("body")).toHaveAttribute("data-clip", /^<svg .*xmlns=/);
  await grid.locator("[data-copy=solid]").first().click();
  await expect(page.locator("body")).toHaveAttribute("data-clip", /<PrismIcon name="layers"/);
  await page.getByRole("button", { name: /^Outline/ }).click();
  const search = page.getByRole("searchbox", { name: "Search icons" });
  await search.fill("appearance");
  await expect(grid.locator("[data-glyph]:visible")).toHaveCount(1);
  await grid.locator("[data-glyph]:visible [data-copy=solid]").click();
  await expect(page.locator("body")).toHaveAttribute("data-clip", /import \{ AppearanceIcon \}/);
  await search.fill("doesnotexist");
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(search).toBeFocused();
  expect(await grid.locator("[data-glyph]:visible").count()).toBeGreaterThan(160);
  expect(await page.pageErrors()).toEqual([]);
});
