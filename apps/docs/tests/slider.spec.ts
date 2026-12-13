import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/docs/slider/");
  await expect(page.locator("astro-island:not([ssr]) #preview")).toBeVisible();
});

test.afterEach(async ({ page }) => {
  expect((await page.pageErrors()).map((error) => error.message)).toEqual([]);
});

test("a drag follows the pointer, then keyboard focus takes over", async ({ page }) => {
  const stage = page.locator("#preview");
  const volume = stage.getByRole("slider", { name: "Volume" });
  const grip = volume.locator("[data-slot=slider-grip]");
  const track = (await stage.locator("[data-slot=slider-track]").boundingBox())!;
  const idle = await grip.evaluate((el) => getComputedStyle(el).boxShadow);
  await volume.hover();
  await expect(volume.locator("[data-slot=slider-value]")).toHaveCSS("opacity", "0");
  await page.mouse.down();
  await page.mouse.move(track.x + track.width * 0.8, track.y, { steps: 8 });
  await expect(volume).toHaveAttribute("data-dragging", "");
  await expect(volume).toHaveAttribute("aria-valuetext", "80%");
  // Pointer focus shows nothing: no outline and no focus border on the grip.
  await expect(grip).toHaveCSS("outline-style", "none");
  await expect(grip).toHaveCSS("box-shadow", idle);
  await expect(volume.locator("[data-slot=slider-value]")).toHaveText("80%");
  await expect(volume.locator("[data-slot=slider-value]")).toHaveCSS("opacity", "1");
  await page.mouse.up();
  await expect(volume).not.toHaveAttribute("data-dragging", "");
  await volume.press("ArrowLeft");
  await expect(volume).toHaveAttribute("aria-valuetext", "79%");
  await expect(grip).toHaveCSS("outline-style", "none");
  await expect(grip).not.toHaveCSS("box-shadow", idle);
  await stage.getByRole("button", { name: "Mute" }).click();
  await expect(volume).toHaveAttribute("aria-valuenow", "0");
  await stage.getByRole("button", { name: "Unmute" }).click();
  await expect(volume).toHaveAttribute("aria-valuenow", "79");
});

test("range limits, fractional stops, vertical controls and disabled state", async ({ page }) => {
  const studio = page.locator("#preview");
  const choose = async (name: string) => {
    await studio.locator("[data-example-list]").getByRole("button", { name: new RegExp(`^${name}`) }).click();
  };
  await choose("Range");
  const lower = studio.getByRole("slider", { name: "Minimum price" });
  const upper = studio.getByRole("slider", { name: "Maximum price" });
  await lower.press("End");
  await expect(lower).toHaveAttribute("aria-valuetext", "$128");
  await expect(upper).toHaveAttribute("aria-valuemin", "144");
  await choose("Ticks");
  const speed = studio.getByRole("slider", { name: "Playback speed" });
  await speed.press("ArrowRight");
  await expect(speed).toHaveAttribute("aria-valuetext", "1.25×");
  await expect(studio.locator("[data-slot=slider-tick]:visible")).toHaveCount(5);
  await choose("Vertical");
  const bass = studio.getByRole("slider", { name: "Bass" });
  await bass.press("ArrowUp");
  await expect(bass).toHaveAttribute("aria-valuetext", "4 dB");
  await choose("Contained");
  await expect(studio.getByRole("slider", { name: "Locked level" })).not.toHaveAttribute("tabindex", "0");
});

test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 812 }, contextOptions: { reducedMotion: "reduce" } });
  test("taps near the grip and above the painted rail set the actual value", async ({ page }) => {
    const stage = page.locator("#preview");
    const track = (await stage.locator("[data-slot=slider-track]").boundingBox())!;
    const volume = stage.getByRole("slider", { name: "Volume" });
    for (const percent of [72, 25]) {
      await page.touchscreen.tap(track.x + track.width * percent / 100, track.y - 6);
      await expect(volume).toHaveAttribute("aria-valuetext", `${percent}%`);
      await expect(volume.locator("[data-slot=slider-value]")).toHaveCSS("opacity", "0");
    }
    await stage.locator("[data-example-list]").getByRole("button", { name: /^Ticks/ }).tap();
    const speed = stage.getByRole("slider", { name: "Playback speed" });
    await speed.press("ArrowLeft");
    await expect(speed).toHaveAttribute("aria-valuetext", "0.75×");
    expect(await speed.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  });
});
