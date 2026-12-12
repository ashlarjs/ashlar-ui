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

  const studio = page.locator("main astro-island:not([ssr])").filter({ has: page.getByRole("radio", { name: "Saving" }) }).first();
  const control = studio.locator("[data-slot=switch]").first();
  const input = studio.getByRole("switch").first();
  await expect(input).toBeChecked();
  await control.click();
  await expect(input).not.toBeChecked();
  await control.click();
  await expect(input).toBeChecked();
  const saving = studio.getByRole("radio", { name: "Saving" });
  await saving.click();
  await checkPage(page, "switch", "#example-async");
  await search(page);
  await page.goBack();
  await checkPage(page, "switch", "#example-async");
  await expect(saving).toHaveAttribute("aria-checked", "true");
  expect(await nav.evaluate((el, first) => el === first, original)).toBe(true);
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
  await preview.getByRole("button", { name: "Code", exact: true }).click();
  await expect(preview.locator("pre")).toContainText('side = "bottom"');
  await expect(preview.locator("pre")).toContainText("delay = 0");
  await expect(preview.locator("pre")).toContainText("@/components/ui/tooltip");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (text: string) => { document.body.dataset.copied = text; } },
    });
  });
  await preview.getByRole("button", { name: "Copy example" }).click();
  const displayed = await preview.locator("pre").innerText();
  await expect.poll(() => page.evaluate(() => document.body.dataset.copied)).toEqual(displayed.trim());
  await preview.getByRole("radio", { name: "Default" }).press("ArrowRight");
  await expect(preview.locator("pre")).toContainText("TooltipSides");
  await preview.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(preview.getByRole("button", { name: "left", exact: true })).toBeVisible();
});

test("the public Pro preview has no source or install controls", async ({ page }) => {
  await page.goto("/docs/query-builder/");
  await expect(page.locator("#preview")).toBeVisible();
  await expect(page.locator("#preview").getByRole("button", { name: "Code" })).toHaveCount(0);
  await expect(page.locator("#install, #code pre")).toHaveCount(0);
  const signIn = page.locator('#code [data-pro-code="query-builder"] [data-pro-status] a');
  await expect(signIn).toBeVisible();
  await expect(signIn).toHaveAttribute("href", "/account");
});
