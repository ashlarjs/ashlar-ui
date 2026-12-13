import { expect, test, type Page } from "@playwright/test";

const sidebar = "[data-sidebar-scroll]";
const link = (page: Page, slug: string) => page.locator(`${sidebar} a[href="/docs/${slug}/"]`);

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("theme", "dark");
    localStorage.setItem("accent", "blue");
  });
  await page.goto("/docs/button/");
  await expect(page.locator("header astro-island:not([ssr]) [data-slot=search-button]")).toBeVisible();
});

test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map((error) => error.message)).toEqual([]);
});

async function checkPage(page: Page, slug: string, hash = "") {
  await expect(page).toHaveURL(`/docs/${slug}/${hash}`);
  await expect(page.locator(`${sidebar} [aria-current=page]`)).toHaveAttribute("href", `/docs/${slug}/`);
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await expect(page.locator("html")).toHaveAttribute("data-accent", "blue");
}

async function search(page: Page) {
  await page.keyboard.press("Control+k");
  const input = page.getByRole("dialog").locator("input");
  await input.fill("Accordion");
  await expect(page.getByRole("dialog").getByText("Accordion", { exact: true }).first()).toBeVisible();
  await input.press("Enter");
  await checkPage(page, "accordion");
}

test("sidebar, interactive demo, search and Back share the same navigation history", async ({ page }) => {
  const nav = page.locator(sidebar);
  const original = await nav.elementHandle();
  await link(page, "label").click();
  await checkPage(page, "label");
  await link(page, "switch").evaluate((a) => a.scrollIntoView({ block: "center" }));
  const offset = await nav.evaluate((el) => el.scrollTop);
  expect(offset).toBeGreaterThan(0);
  await link(page, "switch").click();
  await checkPage(page, "switch");
  await expect.poll(() => nav.evaluate((el) => el.scrollTop)).toBe(offset);

  const studio = page.locator("main astro-island:not([ssr]) #preview");
  const control = studio.locator("[data-slot=switch]").first();
  const input = studio.getByRole("switch").first();
  await expect(input).toBeChecked();
  await control.click();
  await expect(input).not.toBeChecked();
  await control.click();
  await expect(input).toBeChecked();
  const saving = studio.locator("[data-example-list]").getByRole("button", { name: /^Saving/ });
  await saving.click();
  await checkPage(page, "switch", "#example-async");
  await search(page);
  await page.goBack();
  await checkPage(page, "switch", "#example-async");
  await expect(saving).toHaveAttribute("aria-pressed", "true");
  expect(await nav.evaluate((el, first) => el === first, original)).toBe(true);
});

test("page arrows keep the sidebar in place", async ({ page }) => {
  const nav = page.locator(sidebar);
  await link(page, "switch").click();
  await checkPage(page, "switch");
  await link(page, "switch").evaluate((a) => a.scrollIntoView({ block: "center" }));
  const offset = await nav.evaluate((el) => el.scrollTop);
  expect(offset).toBeGreaterThan(0);
  await page.locator("article header").getByRole("link", { name: /^Next: / }).click();
  await page.locator("article header").getByRole("link", { name: "Previous: Switch" }).click();
  await checkPage(page, "switch");
  await expect.poll(() => nav.evaluate((el) => el.scrollTop)).toBe(offset);
});

test("copied examples use install paths", async ({ page }) => {
  for (const [slug, path] of [["switch", "switch"], ["area-chart", "charts/area-chart"]]) {
    const response = await page.request.get(`/docs/${slug}.md`);
    expect(response.ok()).toBe(true);
    const markdown = await response.text();
    expect(markdown).toContain(`@/components/ui/${path}`);
    expect(markdown).not.toContain("@ashlar-ui/ui/components/");
  }
});

test("rapid navigation ends at the last selected component", async ({ page }) => {
  // Dispatch in one task so Playwright cannot serialize the clicks around completed navigations.
  await page.locator(sidebar).evaluate((nav) => {
    for (const slug of ["label", "button", "switch", "textarea", "switch"]) {
      nav.querySelector<HTMLAnchorElement>(`a[href="/docs/${slug}/"]`)!.click();
    }
  });
  await checkPage(page, "switch");
  await expect(page.getByRole("heading", { level: 1, name: "Switch" })).toBeVisible();
});

for (const width of [360, 390]) {
  test.describe(`mobile at ${width}px`, () => {
    test.use({ viewport: { width, height: 844 }, contextOptions: { reducedMotion: "reduce" } });

    test("search with reduced motion keeps the header and page in view", async ({ page }) => {
      for (const slug of ["button", "accordion"]) {
        if (slug === "accordion") await search(page);
        await expect(page.locator("h1").first()).toHaveText(new RegExp(slug, "i"));
        const dimensions = await page.evaluate(() => ({
          pageWidth: document.documentElement.scrollWidth,
          headerWidth: document.querySelector("header")!.scrollWidth,
          animation: getComputedStyle(document.documentElement, "::view-transition-new(docs-main)").animationName,
        }));
        expect(dimensions.pageWidth).toBeLessThanOrEqual(width);
        expect(dimensions.headerWidth).toBeLessThanOrEqual(width);
        expect(dimensions.animation).not.toContain("page-in");
      }
    });
  });
}

test("filter the sidebar and edit the live Tooltip example", async ({ page }) => {
  const filter = page.getByRole("searchbox", { name: "Filter navigation" });
  await filter.fill("tooltip");
  await expect(link(page, "button")).toBeHidden();
  await link(page, "tooltip").click();
  await checkPage(page, "tooltip");
  await expect(filter).toHaveValue("");
  const preview = page.locator("#preview");
  const tip = page.locator('[data-slot="tooltip-content"]');
  await expect(tip).toContainText("Copy");
  await preview.getByLabel("Placement").selectOption("bottom");
  await preview.getByRole("combobox", { name: "Delay" }).selectOption("0");
  await preview.getByRole("button", { name: "Edit", exact: true }).hover();
  await expect(tip).toHaveCount(1);
  await expect(tip).toContainText("Edit");
  await page.keyboard.press("Escape");
  await expect(tip).toHaveCount(0);
  await preview.getByRole("tab", { name: "Code", exact: true }).click();
  await expect(preview.locator("pre")).toContainText('side = "bottom"');
  await expect(preview.locator("pre")).toContainText("delay = 0");
  await expect(preview.locator("pre")).toContainText("@/components/ui/tooltip");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (text: string) => { document.body.dataset.copied = text; } },
    });
  });
  await preview.getByRole("button", { name: "Copy example" }).click();
  await preview.getByRole("button", { name: "Show full code" }).click();
  const displayed = await preview.locator("pre").innerText();
  await expect.poll(() => page.evaluate(() => document.body.dataset.copied)).toEqual(displayed.trim());
  await preview.locator("[data-example-list] button").nth(1).click();
  await expect(preview.locator("pre")).toContainText("TooltipSides");
  await preview.getByRole("tab", { name: "Preview", exact: true }).click();
  await expect(preview.getByRole("button", { name: "left", exact: true })).toBeVisible();
});

test("the public Pro preview has no source or install controls", async ({ page }) => {
  await page.goto("/docs/query-builder/");
  await expect(page.locator("#preview")).toBeVisible();
  await expect(page.locator("#preview").getByRole("tab", { name: "Code" })).toHaveCount(0);
  await expect(page.locator("#install, #code pre")).toHaveCount(0);
  const signIn = page.locator('#code [data-pro-code="query-builder"] [data-pro-status] a');
  await expect(signIn).toBeVisible();
  await expect(signIn).toHaveAttribute("href", "/account");
});

for (const width of [375, 1440]) {
  test(`Slider studio at ${width}px keeps short code visible and switches examples in place`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    if (width === 375) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/docs/slider/");
    const studio = page.locator("astro-island:not([ssr]) #preview");
    await studio.getByRole("tab", { name: "Preview" }).press("ArrowRight");
    await expect(studio.getByRole("tab", { name: "Code" })).toHaveAttribute("aria-selected", "true");
    const panel = studio.getByRole("tabpanel");
    await expect(panel.locator("pre")).toContainText("SliderDemo");
    await expect(panel.locator("[data-slot=code-block-header]")).toHaveCount(0);
    await expect(panel.getByRole("button", { name: "Show full code" })).toHaveCount(0);
    await expect(panel.locator("pre .line").last()).toHaveText("}");
    expect(await panel.evaluate((el) => {
      const last = el.querySelector("pre .line:last-child")!.getBoundingClientRect();
      return last.bottom <= el.getBoundingClientRect().bottom && document.documentElement.scrollWidth <= innerWidth;
    })).toBe(true);
    const examples = studio.locator("[data-example-list]");
    const range = examples.getByRole("button", { name: /^Range/ });
    await expect(examples.locator("[aria-pressed=true]")).toHaveText(/^Default/);
    // Choosing from the list under the stage keeps the Code view and swaps its source in place.
    await range.click();
    await expect(range).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(/#example-range$/);
    await expect(panel.locator("pre")).toContainText("SliderRange");
    expect(await panel.evaluate((el) => el.getBoundingClientRect().top < innerHeight)).toBe(true);
    const install = page.locator("#install");
    // The install command hydrates when it scrolls into view; click it only once it is live.
    await install.getByRole("tab", { name: "npm", exact: true }).scrollIntoViewIfNeeded();
    await expect(install.locator("astro-island:not([ssr])")).toHaveCount(1);
    await install.getByRole("tab", { name: "npm", exact: true }).click();
    await expect(install.getByRole("tabpanel")).toContainText("npx");
    await page.reload();
    await expect(install.getByRole("tab", { name: "npm", exact: true })).toHaveAttribute("aria-selected", "true");
    await expect(range).toHaveAttribute("aria-pressed", "true");
  });
}
