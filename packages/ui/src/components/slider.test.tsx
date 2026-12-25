import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, settle } from "../test/render";
import { Slider } from "./slider";

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;

// jsdom has no layout, PointerEvent or pointer capture: a 200px track and a captured pointer.
beforeEach(() => {
  let captured: Element | undefined;
  Object.assign(Element.prototype, {
    setPointerCapture(this: Element) { captured = this; },
    releasePointerCapture() { captured = undefined; },
    hasPointerCapture(this: Element) { return captured === this; },
  });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 200, 20));
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  for (const key of ["setPointerCapture", "releasePointerCapture", "hasPointerCapture"]) delete (Element.prototype as any)[key];
});

async function pointer(target: Element, type: string, clientX: number) {
  target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX }));
  await settle();
}

describe("Slider stops", () => {
  it.each([
    ["glides between stops far apart", 25, true],
    ["follows the pointer when stops are close", 5, false],
  ])("%s", async (_, step, stepped) => {
    vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(200);
    render(() => <Slider defaultValue={50} step={step} ticks aria-label="Speed" />);
    await settle();
    expect(slot("slider").hasAttribute("data-stepped")).toBe(stepped);
  });
});

describe("Slider pointer input", () => {
  it.each(["contained", "line"] as const)("drags the thumb (%s)", async (variant) => {
    const onChange = vi.fn();
    const onChangeEnd = vi.fn();
    render(() => <Slider defaultValue={50} variant={variant} ticks={11} onChange={onChange} onChangeEnd={onChangeEnd} aria-label="Volume" />);
    await settle();
    const thumb = slot("slider-thumb");
    await pointer(thumb, "pointerdown", 100);
    await pointer(thumb, "pointermove", 120);
    await pointer(thumb, "pointermove", 140);
    await pointer(thumb, "pointerup", 140);
    expect(onChange.mock.calls).toEqual([[60], [70]]);
    expect(onChangeEnd).toHaveBeenLastCalledWith(70);
    expect(slot("slider-thumb")).toBe(thumb);
    expect(thumb.getAttribute("aria-valuenow")).toBe("70");
  });

  it("jumps to a press on the track", async () => {
    const onChange = vi.fn();
    render(() => <Slider defaultValue={50} onChange={onChange} aria-label="Volume" />);
    await settle();
    await pointer(slot("slider-track"), "pointerdown", 40);
    expect(onChange).toHaveBeenLastCalledWith(20);
  });
});
