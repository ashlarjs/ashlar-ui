import { render as solidRender, type JSX } from "@solidjs/web";
import { flush } from "solid-js";

const mounted: Array<{ dispose: () => void; container: HTMLElement }> = [];

/** Mounts a tree into a fresh container on document.body and flushes pending updates. */
export function render(ui: () => JSX.Element) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = solidRender(ui, container);
  mounted.push({ dispose, container });
  flush();
  return { container, dispose };
}

export function cleanup() {
  while (mounted.length) {
    const { dispose, container } = mounted.pop()!;
    dispose();
    container.remove();
  }
  document.body.innerHTML = "";
}

/** Lets microtasks, timers and Solid's queue settle. */
export async function settle(ms = 0) {
  await new Promise((r) => setTimeout(r, ms));
  flush();
}
