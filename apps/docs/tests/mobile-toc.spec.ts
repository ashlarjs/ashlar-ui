import { expect, test } from "@playwright/test";

for (const [url, width, target] of [
  ["/docs/button/", 360, "usage"],
  ["/docs/installation/", 390, "add-the-theme"],
  ["/zh-hant/docs/button/", 767, "examples"],
] as const) {
  test(`outline stays below the header on ${url} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto(url);
    const bar = page.locator("[data-docs-toc]");
    const trigger = bar.locator("astro-island:not([ssr]) button");
    const panel = page.locator('[data-slot="outline-popover-content"]');
    const gap = () => bar.evaluate((el) =>
      el.getBoundingClientRect().top - document.querySelector("[data-site-header]")!.getBoundingClientRect().bottom,
    );
    await expect(bar).toBeHidden();
    await expect(bar).toHaveAttribute("inert", "");
    const background = await page.locator("[data-docs-main]").evaluate((el) => getComputedStyle(el).backgroundColor);
    const header = page.locator("[data-site-header]");
    await expect(header).toHaveCSS("background-color", background);
    await expect(bar).toHaveCSS("background-color", background);
    await page.evaluate(() => window.scrollTo(0, 640));
    await expect(trigger).toBeVisible();
    await expect(bar).toHaveCSS("opacity", "1");
    await expect(header).toHaveAttribute("data-scrolled", "");
    await expect.poll(() => bar.evaluate(el => getComputedStyle(el, "::after").backdropFilter)).toContain("blur");
    expect(await gap()).toBe(0);
    await trigger.click();
    await expect(panel).toBeVisible();
    await expect(panel).toHaveCSS("background-color", background);
    await expect(header).toHaveCSS("background-color", background);
    await expect(bar).toHaveCSS("background-color", background);
    await expect(panel).toHaveCSS("box-shadow", "none");
    await expect.poll(() => bar.evaluate(el => getComputedStyle(el, "::after").display)).toBe("none");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(trigger).toBeFocused();
    await trigger.click();
    await panel.locator(`[href="#${target}"]`).click();
    await expect(panel).toBeHidden();
    await expect(page).toHaveURL(url + "#" + target);
    await expect.poll(() => page.locator("#" + target).evaluate((el) => {
      const top = el.getBoundingClientRect().top;
      return top >= document.querySelector("[data-docs-toc]")!.getBoundingClientRect().bottom && top < innerHeight;
    })).toBe(true);
    expect(await gap()).toBe(0);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(bar).toBeHidden();
  });
}

test("wide docs keep only the side outline visible", async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 812 });
  await page.goto("/docs/button/");
  await expect(page.locator("[data-docs-toc]")).toBeHidden();
  await expect(page.locator('main aside [data-slot="outline"]')).toBeVisible();
});

test("changelog outline targets each release and repeated heading in order", async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 812 });
  await page.goto("/docs/changelog/");
  const headings = await page.locator("article .typeset :is(h2, h3)").evaluateAll((nodes) => nodes.map((el) => el.id));
  expect(headings.length).toBeGreaterThan(0);
  const links = page.locator("main aside [data-outline-id]");
  await expect.poll(() => links.evaluateAll((nodes) => nodes.map((el) => el.getAttribute("href"))))
    .toEqual(headings.map((id) => "#" + id));
});

test("medium widths reveal the floating outline from the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 1160, height: 800 });
  await page.goto("/docs/pie-chart/");
  await expect(page.locator("[data-docs-toc]")).toBeHidden();
  const trigger = page.locator("astro-island:not([ssr]) [data-slot=floating-outline-trigger]");
  await trigger.press("ArrowDown");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("[data-slot=floating-outline-panel] a:focus")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("Highlight shows only one outline after resizing with the popover open", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 840 });
  await page.goto("/docs/highlight/#example-grid");
  await page.locator("[data-docs-toc] astro-island:not([ssr]) button").click();
  const popup = page.locator('[data-slot="outline-popover-content"]');
  await expect(popup).toBeVisible();
  for (const width of [1440, 1280, 1279, 1024, 960, 768, 390]) {
    await page.setViewportSize({ width, height: 840 });
    await expect(popup).toBeHidden();
    const active = page.locator('[data-docs-toc]:visible, main > astro-island > [data-slot="floating-outline"]:visible, main aside [data-slot="outline"]:visible');
    await expect(active, "width " + width).toHaveCount(1);
    const available = await page.evaluate(() => document.documentElement.clientWidth);
    await expect(page.locator("[data-docs-sidebar]")).toBeVisible({ visible: available >= 768 });
    if (available >= 768) await expect(page.locator("[data-docs-toc]")).toBeHidden();
    if (available >= 1280) await expect(active).toHaveAttribute("data-slot", "outline");
  }
});

test("expanded outline leaves the article visible and contains scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 430 });
  await page.goto("/zh-hant/docs/sidebar-nav/");
  const bar = page.locator("[data-docs-toc]");
  const panel = page.locator("[data-slot=outline-popover-content]");
  const list = panel.locator("[data-slot=outline-viewport]");
  const footer = panel.locator("[data-slot=outline-back-to-top]");
  await expect(bar.locator("astro-island:not([ssr])")).toBeAttached();
  await page.evaluate(() => window.scrollTo(0, 600));
  await bar.locator("astro-island:not([ssr]) button").click();
  await expect(panel).toBeVisible();
  await expect(footer).toHaveCount(0);
  const checkBounds = async () => {
    const top = (await bar.boundingBox())!;
    const box = (await panel.boundingBox())!;
    return Math.abs(box.y - top.y - top.height) + Math.max(0, box.height - page.viewportSize()!.height * .46);
  };
  await expect.poll(checkBounds).toBeLessThan(1);

  await expect(panel).toHaveCSS("opacity", "1");
  await list.hover();
  await expect.poll(() => list.evaluate(el => el.matches(":hover"))).toBe(true);
  await page.mouse.wheel(0, 1200);
  await expect.poll(() => list.evaluate(el => el.scrollTop + el.clientHeight >= el.scrollHeight - 1)).toBe(true);
  await page.mouse.wheel(0, 1200);
  expect(await page.evaluate(() => scrollY)).toBe(600);
  const initial = await panel.boundingBox();
  await page.mouse.move(40, 390);
  await page.mouse.wheel(0, 600);

  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(600);
  await expect.poll(() => panel.boundingBox()).toEqual(initial);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(checkBounds).toBeLessThan(1);
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});

test("tablet guides keep the original outline on the right, clear of the article", async ({ page }) => {
  await page.setViewportSize({ width: 940, height: 800 });
  await page.goto("/zh-hant/docs/");
  await page.evaluate(() => scrollTo(0, 320));
  await expect(page.locator("[data-docs-toc]")).toBeHidden();
  const trigger = page.locator("astro-island:not([ssr]) [data-slot=floating-outline-trigger]");
  await expect(trigger).toBeVisible();
  const article = (await page.locator("main article").boundingBox())!;
  expect(article.width).toBeLessThanOrEqual(608);
  expect((await trigger.boundingBox())!.x).toBeGreaterThanOrEqual(article.x + article.width);
  await trigger.press("ArrowDown");
  await expect(page.locator("[data-slot=floating-outline-panel] a:focus")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("header extension reverses in place and honours reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/zh-hant/docs/");
  const trigger = page.locator("[data-docs-toc] astro-island:not([ssr]) button");
  const panel = page.locator('[data-presentation="header"]');
  await page.evaluate(() => scrollTo(0, 650));
  await trigger.click();
  await expect(panel).toHaveCSS("--outline-reveal", "1");
  const position = (await panel.boundingBox())!.y;
  const intermediate = await trigger.evaluate(async (button: HTMLButtonElement) => {
    const list = document.querySelector<HTMLElement>('[data-presentation="header"]')!;
    button.click();
    for (let i = 0; i < 20; i++) {
      await new Promise(requestAnimationFrame);
      const progress = Number(list.style.getPropertyValue("--outline-reveal"));
      if (progress > 0 && progress < .95) {
        button.click();
        return list.isConnected && list.getBoundingClientRect().y;
      }
    }
    return false;
  });
  expect(intermediate).toBe(position);
  await expect(panel).toHaveCSS("--outline-reveal", "1");
  await trigger.click();
  await expect(panel).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await trigger.click();
  await expect(panel).toHaveCSS("--outline-reveal", "1");
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
});
