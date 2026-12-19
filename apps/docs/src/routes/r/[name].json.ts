import { endpointParams } from "ashlarjs";
import type { APIEvent } from "filesystem-routing/api";
import registry from "../../../../../packages/registry/registry.json";
import { installTarget } from "../../../lib/install-target";
import { SITE } from "../../../lib/site";
import { readSource, workspaceImports } from "../../../lib/source";

/**
 * Serves each registry item as shadcn registry-item JSON with file contents inlined, so
 * `shadcn add <site>/r/<name>.json` works. Workspace imports are rewritten to the consumer's `@/` alias,
 * and registry dependencies become absolute URLs on this site. `/r/registry.json` is the index.
 */
type File = { path: string; type: string; target?: string };
type Item = (typeof registry.items)[number] & { registryDependencies?: string[] };

const REWRITES: [RegExp, string][] = [
  // nav-menu is a lib in the workspace but installs beside the components (its registry target).
  [/(["'])(?:\.\.\/)+lib\/nav-menu\1/g, '"@/components/ui/nav-menu"'],
  // A lib that reads the English dictionary (recurrence) reaches it beside the components.
  [/(["'])(?:\.\.\/)+components\/locales\/([\w-]+)\1/g, '"@/components/ui/locales/$2"'],
  // Every other lib installs under the consumer's `@/lib`, wherever the importing file sits.
  [/(["'])(?:\.\.\/)+lib\/([\w-]+)\1/g, '"@/lib/$2"'],
  // Site-only guard: strict-tokens.css drops Tailwind's default palette, which an app still needs.
  [/^@import "\.\/strict-tokens\.css";\n/m, ""],
  [
    /^\/\* The desktop example has its own install; never scan it for classes\. \*\/\n@source not "\.\.\/apps";\n\n?/m,
    "",
  ],
  ...workspaceImports,
];

const rewrite = (src: string) => REWRITES.reduce((s, [re, to]) => s.replace(re, to), src);

/** A lib that installs outside `lib/` (its own `target`, e.g. nav-menu) loses its `./sibling` imports: point them at `@/lib`. */
const rewriteFile = (f: File, src: string) =>
  f.target && f.path.startsWith("packages/ui/src/lib/")
    ? rewrite(src).replace(/(["'])\.\/([\w-]+)\1/g, '"@/lib/$2"')
    : rewrite(src);

export const staticPaths = () => [
  ...registry.items.map((i) => ({ name: i.name })),
  { name: "registry" },
];

export function GET(event: APIEvent) {
  const { name } = endpointParams(event.params);
  if (name === "registry") return Response.json(registry);
  const item = registry.items.find((i) => i.name === name) as Item | undefined;
  if (!item) return Response.json({ error: `No registry item "${name}"` }, { status: 404 });
  return Response.json({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    ...item,
    registryDependencies: (item.registryDependencies ?? []).map((d) => `${SITE}/r/${d}.json`),
    files: (item.files as File[]).map((f) => ({
      ...f,
      ...(f.target && { target: installTarget(f.target) }),
      path: f.path.replace(/^packages\/(ui|core|genui)\/src\//, "").replace(/^packages\/tokens\//, ""),
      content: rewriteFile(f, readSource(f.path)),
    })),
  });
}
