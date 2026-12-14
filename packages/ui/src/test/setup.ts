import { afterEach } from "vitest";
import { cleanup } from "./render";

// jsdom has no layout or animation engine. These stand-ins let components that measure, observe
// or animate mount and run their logic; they never report a size, an intersection or a frame.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

globalThis.IntersectionObserver ??= class {
  root = null;
  rootMargin = "";
  thresholds = [];
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
} as unknown as typeof IntersectionObserver;

// Exit holds (lib/presence) ask the document for running animations.
document.getAnimations ??= () => [];

// A finished, inert Animation for Element.animate.
Element.prototype.animate ??= function () {
  const finished = Promise.resolve();
  return {
    finished,
    ready: finished,
    playState: "finished",
    currentTime: 0,
    effect: null,
    cancel() {},
    finish() {},
    pause() {},
    play() {},
    reverse() {},
    commitStyles() {},
    persist() {},
    addEventListener() {},
    removeEventListener() {},
    onfinish: null,
    oncancel: null,
  } as unknown as Animation;
};
Element.prototype.getAnimations ??= () => [];
Element.prototype.scrollTo ??= function (this: Element, opts?: ScrollToOptions | number, y?: number) {
  if (typeof opts === "object") {
    if (opts.top != null) this.scrollTop = opts.top;
    if (opts.left != null) this.scrollLeft = opts.left;
  } else if (typeof opts === "number") {
    this.scrollLeft = opts;
    this.scrollTop = y ?? 0;
  }
};
Element.prototype.scrollIntoView ??= () => {};
window.scrollTo = () => {};
window.matchMedia ??= (query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  }) as MediaQueryList;

afterEach(() => cleanup());
