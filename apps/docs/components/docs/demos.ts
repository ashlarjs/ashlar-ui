import type { DemoLoader } from "./demo";

/**
 * Every demo in registry/examples, and in the Pro checkout's examples when it is there (D-012), keyed "<name>" for the main demo (<name>-demo.tsx) and "<name>/<id>"
 * for named examples. Only for pages that pick from all of them (the components wall, the landing
 * gallery); component pages import their own. Each demo is its own chunk either way.
 */
const loaders: Record<string, DemoLoader> = Object.fromEntries(
  Object.entries({
    ...import.meta.glob<Awaited<ReturnType<DemoLoader>>>("../../registry/examples/**/*.tsx"),
    ...import.meta.glob<Awaited<ReturnType<DemoLoader>>>("@ashlarui-pro/examples/**/*.tsx"),
  }).map(
    ([path, load]) => [
      path
        .replace(/^.*\/examples\//, "")
        .replace(/\.tsx$/, "")
        .replace(/-demo$/, ""),
      load,
    ],
  ),
);

export const hasDemo = (key: string) => key in loaders;

/** The loader for a demo key, or undefined when there is none. */
export const demoLoader = (key: string): DemoLoader | undefined => loaders[key];
