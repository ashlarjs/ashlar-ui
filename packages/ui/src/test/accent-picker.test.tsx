import { flush } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { AccentPicker } from "../components/accent-picker";
import { cleanup, render } from "./render";

const root = document.documentElement;
const radio = (c: HTMLElement, label: string) => c.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!;

afterEach(() => {
  cleanup();
  root.removeAttribute("data-accent");
  localStorage.clear();
});

describe("accent picker", () => {
  it("with no pick, neutral is checked and <html> has no attribute", () => {
    const { container } = render(() => <AccentPicker />);
    flush();
    expect(radio(container, "Neutral").checked).toBe(true);
    expect(root.hasAttribute("data-accent")).toBe(false);
  });

  it("picking sets data-accent on <html> and keeps it; neutral removes it", () => {
    const { container } = render(() => <AccentPicker />);
    flush();
    radio(container, "Green").click();
    flush();
    expect(root.dataset.accent).toBe("green");
    expect(localStorage.getItem("accent")).toBe("green");
    radio(container, "Neutral").click();
    flush();
    expect(root.hasAttribute("data-accent")).toBe(false);
    expect(localStorage.getItem("accent")).toBe("neutral");
  });

  it("restores a stored pick on mount", () => {
    localStorage.setItem("accent", "violet");
    const { container } = render(() => <AccentPicker />);
    flush();
    expect(root.dataset.accent).toBe("violet");
    expect(radio(container, "Violet").checked).toBe(true);
  });
});
