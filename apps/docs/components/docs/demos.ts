import { createSignal, type Component } from "solid-js";

/**
 * Every demo in registry/examples, keyed "<name>" for the main demo (<name>-demo.tsx) and "<name>/<id>"
 * for named examples. Each demo is its own chunk, so a page downloads only the demos it shows.
 *
 * Islands hydrate synchronously, so a demo must be loaded before its island hydrates: the server loads
 * all of them up front, and the browser loads the ones this page's islands name (`preloadPageDemos`)
 * before the first Demo island hydrates. A key loaded later (an example picked in the studio) renders
 * once its chunk arrives.
 */
const globbed = {
  ...import.meta.glob<Component>("../../registry/examples/**/*.tsx", { import: "default" }),
  // Pro examples from the private checkout, or nothing when the build points @ashlar-pro at pro-stub.
  ...import.meta.glob<Component>("@ashlar-pro/examples/**/*.tsx", { import: "default" }),
};

const loaders: Record<string, () => Promise<Component>> = Object.fromEntries(
  Object.entries(globbed).map(([path, load]) => [
    path
      .replace(/^.*\/examples\//, "")
      .replace(/\.tsx$/, "")
      .replace(/-demo$/, ""),
    load,
  ]),
);

const loaded: Record<string, Component> = {};
const pending: Record<string, Promise<Component | undefined>> = {};
/** Bumped when a chunk arrives, so a Demo waiting on it re-reads. */
const [arrivals, setArrivals] = createSignal(0);

export const hasDemo = (key: string) => key in loaders;

/** The demo's component if its chunk is in; tracks arrivals so callers update when it lands. */
export function loadedDemo(key: string): Component | undefined {
  arrivals();
  return loaded[key];
}

export function loadDemo(key: string): Promise<Component | undefined> {
  if (loaded[key]) return Promise.resolve(loaded[key]);
  if (!loaders[key]) return Promise.resolve(undefined);
  return (pending[key] ??= loaders[key]().then((c) => {
    loaded[key] = c;
    setArrivals((n) => n + 1);
    return c;
  }));
}

/** The demo keys named by this page's islands: Demo's `id` and the studio entries' `key`. */
function pageDemoKeys(doc: Document = document): string[] {
  const keys = new Set<string>();
  for (const island of doc.querySelectorAll("astro-island[props]")) {
    for (const m of (island.getAttribute("props") ?? "").matchAll(/"(?:id|key)":\[0,"([^"]+)"\]/g)) {
      if (hasDemo(m[1]!)) keys.add(m[1]!);
    }
  }
  return [...keys];
}

export const preloadPageDemos = () => Promise.all(pageDemoKeys().map(loadDemo));

/* Astro's ClientRouter swaps pages in place, so this module doesn't run again: load the next
 * page's demos before its islands hydrate, by extending the router's loader. */
if (!import.meta.env.SSR) {
  document.addEventListener("astro:before-preparation", (e) => {
    const event = e as Event & { loader: () => Promise<void>; newDocument?: Document };
    const load = event.loader;
    event.loader = async () => {
      await load();
      if (event.newDocument) await Promise.all(pageDemoKeys(event.newDocument).map(loadDemo));
    };
  });
}

if (import.meta.env.SSR) await Promise.all(Object.keys(loaders).map(loadDemo));
