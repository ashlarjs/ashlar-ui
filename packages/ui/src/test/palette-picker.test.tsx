/// <reference types="vite/client" />
import { readFileSync } from "node:fs";
import { flush } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import palettes from "../../../tokens/palettes.json";
import { PALETTE_LABELS, PALETTES, PalettePicker, paletteScript } from "../components/palette-picker";
import { cleanup, render } from "./render";

const css = readFileSync(`${import.meta.dirname}/../../../tokens/styles/theme-palettes.css`, "utf8");

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("data-palette");
  localStorage.clear();
});

describe("palettes", () => {
  it("the picker offers exactly the palettes the tokens define, original first", () => {
    expect([...PALETTES]).toEqual(palettes.map((p) => p.id));
    for (const p of palettes) expect(PALETTE_LABELS[p.id as keyof typeof PALETTE_LABELS]).toBe(p.name);
  });

  it("every palette but the original sets light and dark roles; the original only its stops", () => {
    for (const id of PALETTES.slice(1)) {
      expect(css).toContain(`html[data-palette="${id}"].dark`);
      expect(css).toContain(`[data-palette="${id}"]:not([data-accent])`);
    }
    const original = css.slice(css.indexOf("/* original"), css.indexOf("/* wonder-horizon */"));
    expect(original).toContain("--palette-1");
    expect(original).not.toContain("--background");
  });

  it("picking sets data-palette on <html> and keeps it; the original removes it", () => {
    const { container } = render(() => <PalettePicker />);
    const radio = (label: string) => container.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!;

    radio("Kyoto Dusk").click();
    flush();
    expect(document.documentElement.dataset.palette).toBe("kyoto-dusk");
    expect(localStorage.getItem("palette")).toBe("kyoto-dusk");

    radio("AshlarUI Original").click();
    flush();
    expect(document.documentElement.hasAttribute("data-palette")).toBe(false);
    expect(localStorage.getItem("palette")).toBe("original");
  });

  it("the pre-paint script restores the pick, else the app's own palette", () => {
    new Function(paletteScript("copper-mirage"))();
    expect(document.documentElement.dataset.palette).toBe("copper-mirage");

    document.documentElement.removeAttribute("data-palette");
    localStorage.setItem("palette", "original");
    new Function(paletteScript("copper-mirage"))();
    expect(document.documentElement.hasAttribute("data-palette")).toBe(false);
  });
});
