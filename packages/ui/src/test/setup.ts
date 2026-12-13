import { afterEach } from "vitest";
import { cleanup } from "./render";

// jsdom has no layout: components that observe size get a ResizeObserver that never fires.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

afterEach(() => cleanup());
