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

test("the Pro section index moves inside the sidebar without changing pages", async ({ page }) => {
  const aside = page.locator("[data-docs-sidebar]");
  const jump = aside.locator('[data-slot="section-jump"]');
  test.skip(!(await jump.count()), "Built without the private checkout");
  const groups = aside.locator("details");
  const heading = groups.filter({ has: page.locator('a[href="/docs/sidebar-index/"]') }).locator("summary");
  await heading.click();
  await expect(link(page, "sidebar-index")).toBeHidden();
  await jump.focus();
  await jump.press("Enter");
  const map = aside.locator('[data-slot="section-map"]');
  await expect(map.getByRole("button")).toHaveCount(await groups.count());
  await map.getByRole("button", { name: /^Navigation/ }).click();
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await expect(jump).toContainText("Navigation");
  await checkPage(page, "button");
  const filter = aside.getByRole("searchbox");
  await filter.fill("Sidebar Index");
  await expect(jump).toBeHidden();
  await expect(link(page, "sidebar-index")).toBeVisible();
  await filter.fill("");
  await expect(jump).toHaveCSS("opacity", "0");
  await expect(link(page, "button")).toBeInViewport();
});

test("scroll reveals the section hint temporarily and the map can be cancelled", async ({ page }) => {
  const aside = page.locator("[data-docs-sidebar]");
  const jump = aside.locator('[data-slot="section-jump"]');
  test.skip(!(await jump.count()), "Built without the private checkout");
  await expect(jump).toHaveCSS("opacity", "0");
  await aside.locator(sidebar).hover();
  await page.mouse.wheel(0, 600);
  await expect(jump).toHaveCSS("opacity", "1");
  await expect(jump).toContainText("Forms");
  await expect(jump).toHaveCSS("opacity", "0");
  await aside.getByRole("searchbox").press("Shift+Tab");
  await expect(jump).toBeFocused();
  await jump.press("Enter");
  const map = aside.locator('[data-slot="section-map"]');
  await expect(map.locator("button:focus")).toContainText("Forms");
  await page.keyboard.press("End");
  await expect(map.locator("button:focus")).toContainText("Blocks");
  await page.keyboard.press("Escape");
  await expect(map).toHaveCount(0);
  await expect(jump).toBeFocused();
});

test("sidebar previews switch real examples and navigate to the chosen one", async ({ page }) => {
  test.skip(!(await page.locator("[data-docs-sidebar] [data-slot=section-jump]").count()), "Built without the private checkout");
  const preview = page.locator('[data-slot="sidebar-preview"]');
  await link(page, "button").hover();
  await expect(preview).toContainText("Save changes");
  await preview.getByRole("button", { name: "Next" }).click();
  await expect(preview).toContainText("Destructive");
  await preview.getByRole("link", { name: "Button" }).click();
  await expect(page.locator('#preview [data-example-list] [aria-pressed=true]')).toContainText("Variants");
  await expect(preview).toHaveCount(0);
  await link(page, "input").hover();
  await expect(preview.locator('input[type=email]')).toHaveCount(1);
  await preview.getByRole("button", { name: "Next" }).click();
  await expect(preview.locator('input[type=password]')).toHaveCount(1);
  await preview.getByRole("link", { name: "Input" }).click();
  await checkPage(page, "input", "#example-types");
  await expect(page.locator("#preview input[type=password]")).toBeVisible();
  await expect(preview).toHaveCount(0);
});

test("the selected elbow stays inside its row across a localized route change", async ({ page }) => {
  await page.goto("/zh-hant/docs/button/");
  const aside = page.locator("[data-docs-sidebar]");
  test.skip(!(await aside.locator('[data-slot="section-jump"]').count()), "Built without the private checkout");
  const row = aside.locator('a[href$="/docs/questionnaire/"]');
  const labelInset = () => row.evaluate(el =>
    el.querySelector(".truncate")!.getBoundingClientRect().left - el.getBoundingClientRect().left);
  const before = await labelInset();
  expect(before).toBeGreaterThanOrEqual(32);
  await row.click();
  await expect(row).toHaveAttribute("aria-current", "page");
  await expect(page).toHaveURL("/zh-hant/docs/questionnaire/");
  await expect.poll(labelInset).toBe(before);
  const marker = aside.locator('[data-slot="sidebar-marker"]');
  await expect(marker).toHaveCount(1);
  await expect(marker).toHaveCSS("opacity", "1");
  await expect.poll(async () => {
    const branch = await row.locator('[data-slot="sidebar-branch"]').boundingBox();
    const box = await marker.boundingBox();
    return Math.abs(box!.y - branch!.y) + Math.abs(box!.x - branch!.x);
  }).toBeLessThan(1);
  await expect(row).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(page.locator('[data-slot="sidebar-preview"]')).toHaveCount(0);
});

test("sidebar rail keeps search clickable while scrolling", async ({ page }) => {
  const aside = page.locator("[data-docs-sidebar]");
  const rail = aside.locator("[data-slot=section-jump]");
  test.skip(!(await rail.count()), "Built without the private checkout");
  const search = aside.getByRole("searchbox");
  const before = await search.boundingBox();
  await aside.locator(sidebar).hover();
  await page.mouse.wheel(0, 400);
  await expect(rail).toHaveCSS("opacity", "1");
  expect(await search.boundingBox()).toEqual(before);
  await search.click({ timeout: 800 });
  await expect(search).toBeFocused();
  await expect(rail).toHaveCSS("opacity", "0");
});

test("sidebar folds reverse in place and respect reduced motion", async ({ page }) => {
  const forms = page.locator(sidebar + " details").filter({ has: page.locator('a[href="/docs/button/"]') });
  test.skip(!(await forms.count()), "Built without the private checkout");
  const heading = forms.locator("summary");
  await expect(heading.locator("[data-slot=sidebar-count]")).toHaveCSS("font-family", /Inter/);
  await heading.scrollIntoViewIfNeeded();
  const sizes = await heading.evaluate(async el => {
    const group = el.parentElement!;
    const list = group.querySelector("ul")!;
    const toggle = () => el.dispatchEvent(new MouseEvent("click", { detail: 1, bubbles: true, cancelable: true }));
    const viewport = group.closest("[data-sidebar-scroll]")!;
    viewport.scrollTop = group.offsetTop - 8;
    const full = list.offsetHeight;
    toggle();
    for (let n = 0; n < 30 && list.offsetHeight > group.closest("[data-sidebar-scroll]")!.clientHeight * .65; n++)
      await new Promise(requestAnimationFrame);
    const midway = list.offsetHeight;
    toggle();
    return { full, midway, reversed: list.offsetHeight };
  });
  expect(sizes.midway).toBeGreaterThan(0);
  expect(sizes.midway).toBeLessThan(sizes.full);
  expect(sizes.reversed).toBe(sizes.midway);
  await expect(forms.locator("ul")).toHaveCSS("height", sizes.full + "px");
  await expect(page.locator(sidebar + " [data-slot=sidebar-marker]")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await heading.click();
  await expect(forms).toHaveJSProperty("open", false);
  await heading.press("Enter");
  await expect(forms).toHaveJSProperty("open", true);
  await expect(link(page, "button")).toBeVisible();
});

test("sidebar tick previews its section before committing a jump", async ({ page }) => {
  const aside = page.locator("[data-docs-sidebar]");
  const rail = aside.locator("[data-slot=section-jump]");
  test.skip(!(await rail.count()), "Built without the private checkout");
  await aside.locator(sidebar).hover();
  await page.mouse.wheel(0, 600);
  await expect(rail).toHaveAccessibleName(/Forms/);
  await expect(rail).toHaveCSS("opacity", "1");
  const box = (await rail.boundingBox())!;
  const tick = rail.locator("[data-slot=section-tick]").first();
  await page.mouse.move(box.x + 6, box.y + 13);
  await expect(rail.locator(":scope > span")).toHaveCSS("opacity", "1");
  await expect(rail).toContainText(/Getting started/i);
  await expect(rail.locator("[data-slot=section-total]")).toHaveText(
    String(await aside.locator("details").first().locator("ul > li").count()),
  );
  await expect.poll(async () => (await tick.boundingBox())!.width).toBeGreaterThan(12);
  await page.mouse.click(box.x + 6, box.y + 13);
  await expect(aside.locator("summary").first()).toBeInViewport();
  await checkPage(page, "button");
});

test("slow page changes keep one progress bar and transition only changed intro text", async ({ page }) => {
  const bar = page.locator("[data-navigation-progress]");
  await expect(bar).toHaveCSS("opacity", "0");
  let release!: () => void;
  const delay = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/docs/checkbox/", async route => {
    await delay;
    await route.continue();
  });
  await page.evaluate(() => {
    document.addEventListener("astro:after-swap", () => {
      const intro = document.querySelector("[data-docs-intro]")!;
      document.body.dataset.outgoing = Array.from(intro.querySelectorAll("[data-docs-outgoing]"))
        .map(el => el.textContent?.trim()).join("|");
    }, { once: true });
  });
  try {
    await link(page, "checkbox").evaluate(el => (el as HTMLAnchorElement).click());
    await expect(bar).toHaveCSS("opacity", "1");
    expect((await bar.boundingBox())!.width).toBeGreaterThan(0);
  } finally {
    release();
  }
  await checkPage(page, "checkbox");
  const trail = page.locator("[data-docs-intro] [data-slot=breadcrumb]");
  await expect(trail.locator("[data-slot=breadcrumb-page]")).toHaveText("Checkbox");
  await expect(page.locator("body")).toHaveAttribute("data-outgoing", /^Button\|Button\|/);
  await expect(page.locator("[data-docs-outgoing]")).toHaveCount(0);
  await expect(bar).toHaveCSS("opacity", "0");
  await expect(page.locator("h1")).toHaveCSS("opacity", "1");
});

test("sidebar active highlight width tracks scrolled height and aligns with its tick", async ({ page }) => {
  const aside = page.locator("[data-docs-sidebar]");
  const rail = aside.locator("[data-slot=section-jump]");
  test.skip(!(await rail.count()), "Built without the private checkout");
  const scroll = aside.locator(sidebar);
  const forms = aside.locator(sidebar + " details").filter({ has: page.locator('a[href="/docs/button/"]') });
  const range = await forms.evaluate((group: HTMLElement) => {
    const viewport = group.closest<HTMLElement>("[data-sidebar-scroll]")!;
    const next = group.nextElementSibling as HTMLElement | null;
    const offset = Math.min(44, viewport.clientHeight / 4);
    const start = Math.max(0, group.offsetTop - offset);
    const end = next ? next.offsetTop - offset : viewport.scrollHeight - viewport.clientHeight;
    const index = Array.from(viewport.querySelectorAll(":scope > details")).indexOf(group);
    return { index, nearStart: start + 8, nearEnd: Math.max(start + 8, end - 16) };
  });
  const cursor = rail.locator('[data-slot="section-position"]');
  const tick = rail.locator('[data-slot="section-tick"]').nth(range.index);
  await scroll.evaluate((el, y) => { el.scrollTop = y; }, range.nearStart);
  const startBox = (await cursor.boundingBox())!;
  const tickStartBox = (await tick.boundingBox())!;
  await scroll.evaluate((el, y) => { el.scrollTop = y; }, range.nearEnd);
  const endBox = (await cursor.boundingBox())!;
  const tickEndBox = (await tick.boundingBox())!;
  expect(endBox.width).toBeGreaterThan(startBox.width + 1);
  expect(endBox.width).toBeLessThanOrEqual(tickEndBox.width + 0.5);
  expect(Math.abs((startBox.x + startBox.width) - (tickStartBox.x + tickStartBox.width))).toBeLessThan(0.5);
  expect(Math.abs((endBox.x + endBox.width) - (tickEndBox.x + tickEndBox.width))).toBeLessThan(0.5);
});

test("revisiting a sidebar page serves from in-memory cache without re-fetching", async ({ page }) => {
  await link(page, "checkbox").evaluate(el => (el as HTMLAnchorElement).click());
  await checkPage(page, "checkbox");
  await link(page, "input").evaluate(el => (el as HTMLAnchorElement).click());
  await checkPage(page, "input");

  let refetched = 0;
  await page.route("**/docs/checkbox/", async route => {
    refetched++;
    await route.continue();
  });
  await link(page, "checkbox").evaluate(el => (el as HTMLAnchorElement).click());
  await checkPage(page, "checkbox");
  expect(refetched).toBe(0);
  await expect(page.locator("[data-navigation-progress]")).toHaveCSS("opacity", "0");
});
