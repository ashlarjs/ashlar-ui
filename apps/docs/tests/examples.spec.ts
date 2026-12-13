import { expect, test } from "@playwright/test";

test("all Tree View examples activate on approach and respond to click and keyboard", async ({ page }) => {
  await page.goto("/docs/tree-view/");
  const examples = page.locator("#examples [id^=example-] > astro-island");
  await expect(examples).toHaveCount(3);
  for (const example of await examples.all()) {
    const branch = example.locator("[role=treeitem][aria-expanded]").first();
    const row = branch.locator("> [data-slot=tree-view-row]");
    await row.scrollIntoViewIfNeeded();
    await expect(example).not.toHaveAttribute("ssr", "");
    await row.click();
    await expect(branch).toHaveAttribute("aria-expanded", "false");
    await branch.press("ArrowRight");
    await expect(branch).toHaveAttribute("aria-expanded", "true");
  }
  await page.getByRole("button", { name: "Collapse all", exact: true }).click();
  await expect(page.locator("#example-controlled")).toContainText("Open: none");
});

test("controlled switch and drawer examples update live", async ({ page }) => {
  for (const name of ["switch", "drawer"]) {
    await page.goto("/docs/" + name + "/");
    const demo = page.locator("#example-controlled > astro-island");
    await demo.locator("[data-demo]").scrollIntoViewIfNeeded();
    await expect(demo).not.toHaveAttribute("ssr", "");
    if (name === "switch") {
      await demo.getByText("Vacation mode").click();
      await expect(demo).toContainText("Replies are paused");
    } else {
      await demo.getByText("Review 3 old threads").click();
      const drawer = page.locator("[data-slot=drawer]");
      await expect(drawer).toBeVisible();
      await drawer.getByText("Not now").click();
      await expect(drawer).toBeHidden();
    }
  }
});

test("Change Summary keeps a readable width and no stale outline after navigation", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 930 });
  await page.goto("/zh-hant/docs/tree-view/");
  const bar = page.locator("[data-docs-toc]");
  await page.evaluate(() => scrollTo(0, 600));
  await expect(bar).toBeHidden();
  await page.locator('[data-docs-sidebar] a[href$="/docs/change-summary/"]').click();
  const card = page.locator(".studio-stage [data-slot=change-summary]");
  await expect(card).toBeVisible();
  await expect(bar).toBeHidden();
  for (const width of [800, 390, 768, 960, 1280]) {
    await page.setViewportSize({ width, height: 930 });
    await expect.poll(() => card.evaluate(el => el.clientWidth)).toBeGreaterThan(280);
    await expect(card.locator("header")).toHaveCount(1);
    expect((await card.locator("header").boundingBox())!.height).toBeLessThan(64);
    await expect(bar).toBeHidden();
  }
});
