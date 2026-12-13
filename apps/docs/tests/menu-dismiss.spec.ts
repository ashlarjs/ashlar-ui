import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test("Menu releases its modal layer after touch dismissal, selection and Escape", async ({ page }) => {
  await page.goto("/docs/menu/");
  const trigger = page.locator("astro-island:not([ssr]) #preview button").filter({ hasText: "Account" }).first();
  const menu = page.locator("[data-slot=menu-content]").first();
  for (const action of ["outside", "select", "trigger", "escape"]) {
    await trigger.tap();
    await expect(menu).toHaveCSS("opacity", "1");
    await menu.evaluate(el => {
      const observer = new MutationObserver(() => {
        if (!el.hasAttribute("data-closed")) return;
        observer.disconnect();
        requestAnimationFrame(() => {
          document.body.dataset.menuExit = String(el.isConnected && el.getAnimations().length > 0);
        });
      });
      delete document.body.dataset.menuExit;
      observer.observe(el, { attributes: true });
    });
    if (action === "outside") await page.touchscreen.tap(16, 240);
    if (action === "select") await menu.getByRole("menuitem").first().tap();
    if (action === "trigger") {
      const box = (await trigger.boundingBox())!;
      await page.touchscreen.tap(box.x + 10, box.y + 10);
    }
    if (action === "escape") await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(page.locator("body")).toHaveAttribute("data-menu-exit", "true");
    await expect(page.locator("body")).not.toHaveCSS("pointer-events", "none");
  }
  expect(await page.pageErrors()).toEqual([]);
});
