import type { APIRoute } from "astro";
import registry from "../../../../../packages/registry/registry.json";
import { readSource } from "@/lib/source";

/**
 * Serves each registry item as shadcn registry-item JSON with file contents inlined, so
 * `shadcn add <site>/r/<name>.json` works. Workspace imports are rewritten to the consumer's `@/` alias,
 * and registry dependencies become absolute URLs on this site.
 */
type File = { path: string; type: string; target?: string };

const REWRITES: [RegExp, string][] = [
  // nav-menu is a lib in the workspace but installs beside the components (its registry target).
  [/(["'])(?:\.\.\/)+lib\/nav-menu\1/g, '"@/components/ui/nav-menu"'],
  // Every other lib installs under the consumer's `@/lib`, wherever the importing file sits.
  [/(["'])(?:\.\.\/)+lib\/([\w-]+)\1/g, '"@/lib/$2"'],
  // Site-only guard: strict-tokens.css drops Tailwind's default palette, which an app still needs.
  [/^@import "\.\/strict-tokens\.css";\n/m, ""],
  [/^\/\* The desktop example has its own install; never scan it for classes\. \*\/\n@source not "\.\.\/apps";\n\n?/m, ""],
  [/(["'])@ashlar-ui\/core\/control-size\1/g, '"@/lib/control-size"'],
  [/(["'])\.\.\/icons\1/g, '"@/components/ui/icons"'],
  [/(["'])@ashlar-ui\/ui\/icons\1/g, '"@/components/ui/icons"'],
  [/(["'])@ashlar-ui\/ui\/components\/([\w-]+)\1/g, '"@/components/ui/$2"'],
];

const rewrite = (src: string) => REWRITES.reduce((s, [re, to]) => s.replace(re, to), src);

/** A lib that installs outside `lib/` (its own `target`, e.g. nav-menu) loses its `./sibling` imports: point them at `@/lib`. */
const rewriteFile = (f: File, src: string) =>
  f.target && /^packages\/ui\/src\/lib\//.test(f.path) ? rewrite(src).replace(/(["'])\.\/([\w-]+)\1/g, '"@/lib/$2"') : rewrite(src);
const base = new URL(import.meta.env.BASE_URL, import.meta.env.SITE).href.replace(/\/$/, "");

export function getStaticPaths() {
  return [...registry.items.map((i) => ({ params: { name: i.name } })), { params: { name: "registry" } }];
}

export const GET: APIRoute = ({ params }) => {
  if (params.name === "registry") return Response.json(registry);
  const item = registry.items.find((i) => i.name === params.name)!;
  return Response.json({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    ...item,
    registryDependencies: (("registryDependencies" in item ? item.registryDependencies : undefined) ?? []).map((d) => `${base}/r/${d}.json`),
    files: (item.files as File[]).map((f) => ({
      ...f,
      path: f.path.replace(/^packages\/(ui|core)\/src\//, "").replace(/^packages\/tokens\//, ""),
      content: rewriteFile(f, readSource(f.path)),
    })),
  });
};
