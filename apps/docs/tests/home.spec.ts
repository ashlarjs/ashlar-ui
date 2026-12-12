import { expect, test } from "@playwright/test";

test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map((error) => error.message)).toEqual([]);
});

test("showcase switches date ranges and links to the active component", async ({ page }) => {
  await page.goto("/");
  const demo = page.locator("main astro-island:not([ssr])").filter({ has: page.getByRole("radiogroup", { name: "Live examples" }) });
  const link = demo.getByRole("link", { name: /View component/ });
  await expect(link).toHaveAttribute("href", "/docs/area-chart/");
  const visitors = demo.getByText("Visitors", { exact: true }).first().locator("..");
  const before = await visitors.textContent();
  await demo.getByRole("radio", { name: "7D" }).click();
  await expect(visitors).not.toHaveText(before!);
  await demo.getByRole("radio", { name: "Analytics" }).press("ArrowRight");
  await expect(demo.locator("[data-slot=kanban-column]")).toHaveCount(4);
  await expect(link).toHaveAttribute("href", "/docs/kanban/");
  await demo.getByRole("radio", { name: "Agent" }).click();
  await expect(link).toHaveAttribute("href", "/docs/agent-log/");
});

test("header switches categories on the same catalogue page", async ({ page }) => {
  await page.goto("/");
  for (const category of ["blocks", "charts"]) {
    await page.locator(`header a[href$="#${category}"]`).first().click();
    await expect(page.locator(`[data-category="${category}"]`)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(`[data-card="${category}"]`).first()).toBeVisible();
    await expect(page.locator('[data-card="forms"]').first()).toBeHidden();
  }
  await page.goBack();
  await expect(page.locator('[data-category="blocks"]')).toHaveAttribute("aria-pressed", "true");
});

test("components menu centers charts and blocks and closes with Escape", async ({ page }) => {
  await page.goto("/");
  const trigger = page.locator("header [data-slot=navigation-menu-trigger]");
  test.skip(!(await trigger.count()), "Optional Pro menu unavailable");
  await expect(page.locator("header astro-island:not([ssr]) [data-slot=navigation-menu-trigger]")).toBeVisible();
  await trigger.hover();
  const menu = page.locator("[data-slot=mega-menu]");
  await expect(menu.locator('section[aria-label="Forms"]')).toBeVisible();
  await menu.locator("[data-slot=mega-menu-categories]").getByText("Charts", { exact: true }).hover();
  await expect(menu.locator('section[aria-label="Charts"]')).toBeVisible();
  // Check the rendered SVG, since the plot wrapper can be centered while the SVG is scaled twice.
  const plots = menu.locator("[data-slot=chart-plot] > svg");
  await expect(plots).toHaveCount(7);
  await expect.poll(() => plots.evaluateAll((nodes) => nodes.every((node) => {
    const frame = node.closest("[inert]")!.getBoundingClientRect();
    const svg = node.getBoundingClientRect();
    return svg.width >= frame.width * 0.8 && svg.height <= frame.height &&
      Math.abs(svg.x + svg.width / 2 - frame.x - frame.width / 2) < 2 &&
      Math.abs(svg.y + svg.height / 2 - frame.y - frame.height / 2) < 2;
  }))).toBe(true);
  await menu.locator("[data-slot=mega-menu-categories]").getByText("Blocks", { exact: true }).hover();
  const split = menu.locator("[data-slot=auth-split]");
  await expect(split).toBeVisible();
  await expect.poll(() => split.evaluate((node) => {
    const frame = node.closest("[inert]")!.getBoundingClientRect();
    const preview = node.parentElement!.getBoundingClientRect();
    return preview.width <= frame.width && preview.height <= frame.height &&
      Math.abs(preview.x + preview.width / 2 - frame.x - frame.width / 2) < 2 &&
      Math.abs(preview.y + preview.height / 2 - frame.y - frame.height / 2) < 2;
  })).toBe(true);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
});

test("mobile header opens navigation without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/zh-hant/");
  await expect(page.locator("header astro-island:not([ssr])").getByRole("button", { name: "開啟導覽" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.getByRole("button", { name: "開啟導覽" }).click();
  await expect(page.locator("[data-mobile-nav]")).toBeVisible();
});

test("gallery, calendar and keyboard demo work on a narrow localized page", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/zh-hant/");
  const gallery = page.locator("section[aria-labelledby=live]");
  await gallery.scrollIntoViewIfNeeded();
  const group = gallery.locator("astro-island:not([ssr])").getByRole("radiogroup", { name: "動手試試這些元件" });
  await group.getByRole("radio", { name: "精選" }).press("ArrowRight");
  await expect(gallery.locator("a[href='/zh-hant/docs/combobox/']")).toBeVisible();
  await group.getByRole("radio", { name: "圖表" }).click();
  await expect(gallery.locator("[data-slot=heatmap]")).toBeVisible();
  await group.getByRole("radio", { name: "Agent" }).click();
  await expect(gallery.locator("a[href='/zh-hant/docs/agent-log/']")).toBeVisible();
  const theme = page.locator("section[aria-labelledby=theme]");
  await theme.getByRole("radio", { name: "紫" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-accent", "violet");
  const month = theme.locator("[data-slot=calendar]");
  const before = await month.innerText();
  await theme.getByRole("button", { name: "下個月" }).click();
  await expect.poll(() => month.innerText()).not.toBe(before);
  const grid = page.locator("section[aria-labelledby=why] astro-island:not([ssr]) [role=grid]");
  await page.locator("section[aria-labelledby=why]").scrollIntoViewIfNeeded();
  await grid.locator('[tabindex="0"]').press("ArrowDown");
  await expect(grid.getByRole("button").nth(11)).toBeFocused();
  await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
});

test("header divider follows page scroll without moving the content", async ({ page }) => {
  await page.goto("/docs/button/");
  const header = page.locator("[data-site-header]");
  const clear = "rgba(0, 0, 0, 0)";
  await expect(header).toHaveCSS("border-bottom-color", clear);
  const height = (await header.boundingBox())!.height;
  await page.evaluate(() => window.scrollTo(0, 120));
  await expect(header).toHaveAttribute("data-scrolled", "");
  await expect(header).not.toHaveCSS("border-bottom-color", clear);
  expect((await header.boundingBox())!.height).toBe(height);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(header).toHaveCSS("border-bottom-color", clear);
});

test("accent previews stay local and keyboard selection persists", async ({ page }) => {
  await page.goto("/");
  const root = page.locator("html");
  const trigger = page.locator("header astro-island:not([ssr]) .accent-trigger");
  await trigger.click();
  const palette = page.locator("[data-slot=popover-content]");
  const scene = palette.locator(".accent-scene");
  await palette.getByRole("radio", { name: "Violet" }).hover();
  await expect(scene).toHaveAttribute("data-accent", "violet");
  await expect(root).not.toHaveAttribute("data-accent");
  expect(await page.evaluate(() => localStorage.getItem("accent"))).toBeNull();
  await palette.getByRole("radio", { name: "Blue" }).click();
  await expect(root).toHaveAttribute("data-accent", "blue");
  await page.keyboard.press("ArrowRight");
  await expect(root).toHaveAttribute("data-accent", "green");
  await expect(scene).toHaveAttribute("data-accent", "green");
  await page.keyboard.press("Escape");
  await expect(palette).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.reload();
  await expect(trigger).toHaveAccessibleName("Accent: Green");
  await trigger.press("Enter");
  await expect(palette.getByRole("radio", { name: "Green" })).toBeFocused();
  await page.keyboard.press("Home");
  await expect(root).not.toHaveAttribute("data-accent");
});

test("mobile palette supports dark mode and reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/zh-hant/");
  await page.locator("header astro-island:not([ssr]) .accent-trigger").click();
  const palette = page.locator("[data-slot=popover-content]");
  await expect(palette).toBeInViewport({ ratio: 1 });
  await palette.getByRole("radio", { name: "深色" }).click();
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await palette.getByRole("radio", { name: "紫" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-accent", "violet");
  await expect(palette.locator(".accent-scene g").first()).toHaveCSS("transition-duration", "0s");
});
