import { readFileSync } from "node:fs";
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

test("home, sidebar and catalogue share the registry index count", async ({ page }) => {
  const registry = JSON.parse(readFileSync(new URL("../../../packages/registry/registry.json", import.meta.url), "utf8"));
  const total = registry.items.filter((i: { type: string }) => i.type === "registry:ui" || i.type === "registry:block").length;
  await page.goto("/docs/components/");
  // Every free card is in the index; Pro previews are listed but not counted.
  const pro = JSON.parse(readFileSync(new URL("../content/pro-items.json", import.meta.url), "utf8")).map((i: { name: string }) => `/docs/${i.name}/`);
  const hrefs = await page.locator("[data-wall] [data-card] > a").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  const free = hrefs.filter((href) => !pro.includes(href)).length;
  expect(free).toBe(total);
  await expect(page.getByText(`${total} free components and blocks, plus Pro previews.`)).toBeVisible();
  await expect(page.locator('[data-sidebar-scroll] a[href="/docs/components/"] span')).toHaveText(String(total));
  await page.goto("/");
  await expect(page.locator("main p").first()).toContainText(`${total} free components and blocks`);
  await expect(page.getByRole("link", { name: `All ${total} components` })).toBeVisible();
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

test("docs keep the current page unfilled and highlight only other rows on hover", async ({ page }) => {
  await page.goto("/docs/button/");
  const transparent = "rgba(0, 0, 0, 0)";
  const sidebar = page.locator("[data-docs-sidebar]");
  await expect(sidebar).toHaveCSS("background-color", transparent);
  await expect(sidebar).toHaveCSS("border-inline-end-width", "0px");
  await expect(sidebar.locator("label")).toHaveCSS("border-width", "0px");
  await expect(page.locator("#preview")).toHaveCSS("border-width", "0px");
  const selected = sidebar.locator("[aria-current=page]");
  await expect(selected).toHaveCSS("background-color", transparent);
  const hover = sidebar.locator('[data-slot="sidebar-hover"]');
  if (await hover.count()) {
    await expect(sidebar.locator("astro-island:not([ssr]) [data-slot=sidebar-index]")).toBeVisible();
    const other = sidebar.locator('a[href="/docs/locale-provider/"]');
    await other.hover();
    await expect(hover).toHaveCSS("opacity", "1");
    const heading = sidebar.locator("details:has([aria-current=page]) summary");
    const group = await heading.boundingBox();
    await expect.poll(async () => (await hover.boundingBox())?.width).toBe(group?.width);
    expect((await hover.boundingBox())?.x).toBe(group?.x);
    await selected.hover();
    await expect(hover).toHaveCSS("opacity", "0");
    await expect(selected).toHaveCSS("background-color", transparent);
  }
  await expect(page.locator("body")).toHaveCSS("font-family", /Onest Variable/);
  await expect(page.locator("main h1").first()).toHaveCSS("font-family", /Plus Jakarta Sans Variable/);
  const current = page.locator("[data-site-header] nav [aria-current=page]");
  await expect(current).toHaveCSS("background-color", transparent);
  if (await current.getAttribute("data-slot") === "navigation-menu-trigger") {
    await expect(page.locator("header astro-island:not([ssr]) [data-slot=navigation-menu-trigger]")).toBeVisible();
    await current.hover();
    await expect(page.locator("[data-slot=mega-menu]")).toBeVisible();
    await expect(current).not.toHaveCSS("background-color", transparent);
    await page.keyboard.press("Escape");
    await expect(current).toHaveCSS("background-color", transparent);
  }
});

test("Components uses a keyboard underline without a pointer ring", async ({ page }) => {
  await page.goto("/");
  const trigger = page.locator("header [data-slot=navigation-menu-trigger]");
  test.skip(!(await trigger.count()), "Optional Pro menu unavailable");
  await expect(page.locator("header astro-island:not([ssr]) [data-slot=navigation-menu-trigger]")).toBeVisible();
  // The unwanted ring lasts only until the menu takes focus. Sample it at the focus event.
  await trigger.evaluate((el) => {
    el.addEventListener("focus", () => { el.dataset.hoverShadow = getComputedStyle(el).boxShadow; }, { once: true });
  });
  await trigger.hover();
  await expect(page.locator("[data-slot=mega-menu]")).toBeVisible();
  await expect(trigger).toHaveAttribute("data-hover-shadow", /^(?!.*2px).+$/);
  await expect(trigger).toHaveCSS("text-decoration-line", "none");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveCSS("text-decoration-line", "underline");
  await expect(trigger).toHaveCSS("box-shadow", /^(?!.*2px).+$/);
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveCSS("text-decoration-line", "underline");
  await expect(trigger).toHaveCSS("box-shadow", /^(?!.*2px).+$/);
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

test("header blur follows page scroll without moving the content", async ({ page }) => {
  await page.goto("/docs/button/");
  const header = page.locator("[data-site-header]");
  const edge = () => header.evaluate(el => getComputedStyle(el, "::after").backdropFilter);
  await expect.poll(edge).toBe("none");
  const height = (await header.boundingBox())!.height;
  await page.evaluate(() => window.scrollTo(0, 120));
  await expect(header).toHaveAttribute("data-scrolled", "");
  await expect.poll(edge).toContain("blur");
  await expect(header).toHaveCSS("view-transition-name", "none");
  expect((await header.boundingBox())!.height).toBe(height);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(edge).toBe("none");
});

test("accent previews stay local and keyboard selection persists", async ({ page }) => {
  await page.goto("/");
  const root = page.locator("html");
  const trigger = page.locator("header astro-island:not([ssr]) .accent-trigger");
  await trigger.click();
  const palette = page.locator("[data-slot=popover-content]");
  const scene = palette.locator(".accent-scene");
  const violet = palette.getByRole("radio", { name: "Violet" });
  await expect(violet).toBeVisible();
  // Under load the palette can still be opening when the pointer arrives, so the swatch misses the
  // enter. Wait for the open animation, then hover until the preview state is there.
  await palette.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
  await expect(async () => {
    await page.mouse.move(0, 0);
    await violet.hover();
    await expect(scene).toHaveAttribute("data-accent", "violet", { timeout: 1000 });
  }).toPass();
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

test("the docs canvas follows system appearance until a theme is chosen", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/docs/button/");
  const body = page.locator("body");
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(body).toHaveCSS("background-color", "rgb(14, 14, 13)");
  await expect(page.locator("[data-site-header]")).toHaveCSS("background-color", "rgb(14, 14, 13)");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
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
  await page.emulateMedia({ colorScheme: "dark" });
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await palette.getByRole("radio", { name: "紫" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-accent", "violet");
  await expect(palette.locator(".accent-scene g").first()).toHaveCSS("transition-duration", "0s");
});

test("a custom accent previews locally, survives a reload and resets with a preset", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const trigger = page.locator("header astro-island:not([ssr]) .accent-trigger");
  const palette = page.locator("[data-slot=popover-content]");
  const custom = palette.getByRole("button", { name: "Custom colour" });
  const hex = palette.getByLabel("Hex colour");
  await trigger.click();
  await custom.click();
  await expect(palette).toBeInViewport({ ratio: 1 });
  for (const [value, ink] of [["ffffff", "black"], ["127b75", "white"]]) {
    await hex.fill(value);
    await hex.press("Enter");
    await expect(palette.locator(".accent-scene")).toHaveCSS("--picked-ink", ink);
    await expect(page.locator("html")).not.toHaveAttribute("data-accent");
  }
  await palette.getByRole("button", { name: "Apply" }).click();
  await expect(custom).toBeFocused();
  await expect(page.locator("html")).toHaveCSS("--picked", "#127b75");
  await page.reload();
  await expect(trigger).toHaveAccessibleName("Accent: #127B75");
  await expect(page.locator("html")).toHaveCSS("--picked-ink", "white");
  await trigger.click();
  await palette.getByRole("radio", { name: "Neutral" }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-accent");
  await expect(page.locator("html")).toHaveCSS("--picked", "");
});

test("header has one theme picker and honours reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/button/");
  await page.locator(".ashlar-home").hover();
  await expect(page.locator(".ashlar-home path").first()).toHaveCSS("animation-name", "none");
  await page.locator("header astro-island:not([ssr]) .accent-trigger").click();
  await expect(page.getByRole("radiogroup", { name: "Theme", exact: true })).toHaveCount(1);
});

test("chart guidance links to local examples and exposes the full source", async ({ page }) => {
  await page.goto("/zh-hant/docs/pie-chart/");
  await expect(page.locator("#when-to-use a")).toHaveCount(3);
  await expect(page.locator("#when-to-use a").first()).toHaveAttribute("href", "/zh-hant/docs/bar-chart/");
  await expect(page.locator("#usage pre")).toContainText("const allocation");
  const disclosure = page.locator("#example-pie summary");
  await expect(disclosure).toHaveCSS("list-style-type", "none");
  await disclosure.press("Enter");
  await expect(page.locator("#example-pie pre")).toBeVisible();
});

test("the header mark completes a staggered assembly and replays on hover and focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/docs/button/");
  const mark = page.locator(".ashlar-home");
  const animations = () => mark.evaluate(el => el.getAnimations({ subtree: true }).map(a => a.playState));
  const finished = () => expect.poll(animations).toEqual(Array(4).fill("finished"));
  await expect(mark.locator("path")).toHaveCount(4);
  await expect(mark.locator("path").first()).toHaveCSS("animation-name", "ashlar-assemble");
  const endTimes = await mark.evaluate(el => el.getAnimations({ subtree: true })
    .map(a => Math.round(Number(a.effect!.getComputedTiming().endTime))).sort((a, b) => a - b));
  expect(endTimes).toEqual([1180, 1240, 1300, 1360]);
  await finished();
  await mark.hover();
  await expect.poll(animations).toContain("running");
  await page.mouse.move(400, 200);
  await finished();
  await page.keyboard.press("Tab");
  await mark.focus();
  await expect.poll(animations).toContain("running");
  await finished();
});

test("the sidebar filter shows focus from the keyboard only", async ({ page }) => {
  await page.goto("/docs/switch/");
  const label = page.locator("[data-docs-sidebar] label");
  const icon = label.locator("svg");
  const idle = await icon.evaluate((el) => getComputedStyle(el).color);
  const search = label.getByRole("searchbox");
  await search.click();
  await expect(search).toBeFocused();
  await page.mouse.move(0, 0);
  // A click into the field shows nothing.
  await expect(label).toHaveCSS("box-shadow", "none");
  await expect(label).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(icon).toHaveCSS("color", idle);
  // Arriving by keyboard shows the highlight fill, still with no ring.
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(search).toBeFocused();
  await expect(label).toHaveCSS("box-shadow", "none");
  await expect(label).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(icon).not.toHaveCSS("color", idle);
  await page.keyboard.press("Tab");
  const heading = page.locator("[data-docs-sidebar] summary").first();
  if (await heading.count()) {
    await expect(heading).toBeFocused();
    await page.keyboard.press("Tab");
  }
  await expect(page.locator("[data-sidebar-scroll] a").first()).toHaveCSS("text-decoration-line", "underline");
});

test("the mega menu keeps its contents through dismissal and skips motion when requested", async ({ page }) => {
  await page.goto("/docs/switch/");
  const trigger = page.locator("header [data-slot=navigation-menu-trigger]");
  test.skip(!(await trigger.count()), "Optional Pro menu unavailable");
  const viewport = page.locator("header [data-slot=navigation-menu-viewport]");
  const menu = viewport.locator("[data-slot=mega-menu]");
  await expect(page.locator("header astro-island:not([ssr]) [data-slot=navigation-menu-trigger]")).toBeVisible();
  for (const action of ["escape", "leave", "outside", "reduced"]) {
    if (action === "reduced") await page.emulateMedia({ reducedMotion: "reduce" });
    await trigger.hover();
    await expect(menu).toBeVisible();
    await viewport.evaluate(async (el) => {
      await Promise.allSettled(el.getAnimations().map((a) => a.finished));
      delete document.body.dataset.menuExit;
      el.addEventListener("animationstart", (event) => {
        if (event.target === el && el.hasAttribute("data-closed") && el.hasAttribute("inert") && el.querySelector("[data-slot=mega-menu]")) {
          document.body.dataset.menuExit = "started";
        }
      });
      el.addEventListener("animationend", (event) => {
        if (event.target === el && document.body.dataset.menuExit === "started" && el.querySelector("[data-slot=mega-menu]")) {
          document.body.dataset.menuExit = "finished";
        }
      });
    });
    if (action === "leave") await page.mouse.move(1200, 650);
    else if (action === "outside") await page.mouse.click(2, 20);
    else await page.keyboard.press("Escape");
    await expect(viewport).toHaveCount(0);
    expect(await page.evaluate(() => document.body.dataset.menuExit), action).toBe(action === "reduced" ? undefined : "finished");
    await page.mouse.move(1200, 650);
  }
});

test("static code and FAQ panels work before hydration", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL: test.info().project.use.baseURL });
  try {
    for (const [url, selector] of [["/docs/button/", "#code"], ["/blog/best-solidjs-component-libraries/", "#faq details:first-child"]]) {
      await page.goto(url);
      const root = page.locator(selector);
      const trigger = root.locator("[data-slot=collapsible-trigger]").first();
      const panel = root.locator("[data-slot=collapsible-panel]").first();
      await expect(trigger).toBeVisible();
      await expect(panel).toBeHidden();
      await trigger.press("Enter");
      await expect(panel).toBeVisible();
    }
  } finally {
    await page.close();
  }
});

test("hero install bar, SolidJS 2 reactivity figure, and Pro pack links work", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main [data-slot=command-copy]").first()).toContainText(
    "pnpm dlx shadcn@latest add https://ashlarui.com/r/theme.json",
  );
  const why = page.locator("section[aria-labelledby=why]");
  await why.scrollIntoViewIfNeeded();
  const island = why.locator("astro-island:not([ssr])");
  await expect(island.getByText("Tree renders: 1")).toBeVisible();
  await expect(island.getByText("Nodes patched: 0")).toBeVisible();
  await island.getByRole("button", { name: "Update 1 signal" }).click();
  await expect(island.getByText("Tree renders: 1")).toBeVisible();
  await expect(island.getByText("Nodes patched: 1")).toBeVisible();
  await island.getByRole("button", { name: "Update 1 signal" }).click();
  await expect(island.getByText("Tree renders: 1")).toBeVisible();
  await expect(island.getByText("Nodes patched: 2")).toBeVisible();

  const pro = page.locator("section[aria-labelledby=pro]");
  await expect(pro.getByRole("heading", { name: "Core Pro Blocks" })).toBeVisible();
  await expect(pro.getByRole("heading", { name: "Trading & Fintech Pack" })).toBeVisible();
  for (const [label, href] of [
    ["Data Grid", "/docs/data-grid/"],
    ["Query Builder", "/docs/query-builder/"],
    ["Admin Dashboard", "/docs/admin-dashboard/"],
    ["Mega Menu", "/docs/mega-menu/"],
    ["P&L Calendar", "/docs/pnl-calendar/"],
    ["Trade Entry", "/docs/trade-entry/"],
    ["Performance Analytics", "/docs/performance-analytics/"],
    ["Trade Import", "/docs/trade-import/"],
  ]) {
    await expect(pro.locator(`a[href="${href}"]`)).toContainText(label);
  }
  await expect(pro.getByText("Sidebar Index")).toBeVisible();
});

test("CJK display headings drop tight Latin negative tracking", async ({ page }) => {
  await page.goto("/");
  const enTracking = await page.locator("main h1").first().evaluate((el) => parseFloat(getComputedStyle(el).letterSpacing));
  expect(enTracking).toBeLessThan(0);

  for (const path of ["/zh-hant/", "/ja/"]) {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    const tracking = await page.locator("main h1, main h2").evaluateAll((nodes) =>
      nodes.map((el) => getComputedStyle(el).letterSpacing),
    );
    expect(tracking.every((v) => v === "normal" || parseFloat(v) === 0)).toBe(true);
  }
});
