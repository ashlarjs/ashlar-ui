import { flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, settle } from "../test/render";
import { FloatingOutline } from "./floating-outline";

const items = [
  { id: "a", title: "Overview", depth: 2 as const },
  { id: "b", title: "Usage", depth: 2 as const },
];

/** jsdom has no layout: place the rail with its left edge at `left` and 40px wide, in a 390px viewport. */
function placeRail(left: number) {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const isRail = this.dataset.slot === "floating-outline";
    const x = isRail ? left : 0;
    const width = isRail ? 40 : 0;
    return { left: x, right: x + width, top: 0, bottom: 0, width, height: 0, x, y: 0, toJSON() {} } as DOMRect;
  });
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(390);
}

describe("FloatingOutline panel width (ASH-111)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("narrows the panel to the room beside the rail on a phone", async () => {
    placeRail(150); // end side: the panel opens to the left, into 150px less the gap and gutter
    const { container } = render(() => <FloatingOutline items={items} defaultOpen />);
    await settle();
    flush();
    const panel = container.querySelector<HTMLElement>('[data-slot="floating-outline-panel"]')!;
    expect(panel.style.getPropertyValue("--floating-outline-room")).toBe("134px");
    expect(panel.className).toContain("max-w-[var(--floating-outline-room,16rem)]");
  });

  it("measures toward the far edge when the rail is on the start side", async () => {
    placeRail(16);
    const { container } = render(() => <FloatingOutline items={items} side="start" defaultOpen />);
    await settle();
    const panel = container.querySelector<HTMLElement>('[data-slot="floating-outline-panel"]')!;
    // 390 - (16 + 40) - 8 - 8
    expect(panel.style.getPropertyValue("--floating-outline-room")).toBe("318px");
  });
});
