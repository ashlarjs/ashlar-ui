import { createSignal } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, settle } from "../test/render";
import { ColorPicker } from "./color-picker";

afterEach(cleanup);

const presets = [
  { value: "#0e7490", label: "Teal" },
  { value: "#be123c", label: "Rose" },
];
const group = () => document.querySelector<HTMLElement>('[data-slot="color-picker-presets"]');
const swatch = (label: string) => document.querySelector<HTMLButtonElement>(`[data-slot="color-picker-presets"] button[aria-label="${label}"]`)!;

describe("ColorPicker inlinePresets", () => {
  it("shows the presets beside the chip, outside the popover", async () => {
    render(() => <ColorPicker label="Accent" defaultValue="#0e7490" presets={presets} inlinePresets />);
    await settle();
    expect(group()).not.toBeNull();
    expect(group()!.getAttribute("aria-label")).toBe("Accent presets");
    expect(group()!.closest('[data-slot="color-picker"]')?.querySelector('[data-slot="color-picker-trigger"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="color-picker-content"]')).toBeNull();
    expect(swatch("Teal").getAttribute("aria-pressed")).toBe("true");
  });

  it("picks a preset from the row", async () => {
    const [value, setValue] = createSignal("#0e7490");
    render(() => <ColorPicker label="Accent" value={value()} onChange={setValue} presets={presets} inlinePresets />);
    await settle();
    swatch("Rose").click();
    await settle();
    expect(value()).toBe("#be123c");
    expect(swatch("Rose").getAttribute("aria-pressed")).toBe("true");
    expect(document.querySelector('[data-slot="color-picker-trigger"]')!.getAttribute("aria-label")).toBe("Accent: #BE123C");
  });

  it("keeps the presets in the panel by default", async () => {
    render(() => <ColorPicker label="Accent" defaultValue="#0e7490" presets={presets} />);
    await settle();
    expect(group()).toBeNull();
    expect(document.querySelector('[data-slot="color-picker"]')).toBeNull();
  });
});
