import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/** Repository root; the docs app runs from apps/docs. */
export const REPO_ROOT = resolve(process.cwd(), "../..");

/** Read a repo-relative file at build time. */
export function readSource(path: string): string {
  return readFileSync(resolve(REPO_ROOT, path), "utf8");
}

/** The example files for an item: its main demo and each named example. */
export function demoPath(name: string, id?: string) {
  return id ? `apps/docs/registry/examples/${name}/${id}.tsx` : `apps/docs/registry/examples/${name}-demo.tsx`;
}

/** Keep examples and the files installed from /r on the same aliases. */
export const workspaceImports: [RegExp, string][] = [
  [/(["'])@ashlar-ui\/core\/control-size\1/g, '"@/lib/control-size"'],
  [/(["'])@ashlar-ui\/genui\1/g, '"@/components/ui/genui"'],
  [/(["'])\.\.\/icons\1/g, '"@/components/ui/icons"'],
  [/(["'])@ashlar-ui\/ui\/icons\1/g, '"@/components/ui/icons"'],
  [/(["'])@ashlar-ui\/ui\/components\/((?:[\w-]+\/)*[\w-]+)\1/g, '"@/components/ui/$2"'],
  [/(["'])@ashlar-ui\/ui\/lib\/nav-menu\1/g, '"@/components/ui/nav-menu"'],
  [/(["'])@ashlar-ui\/ui\/lib\/([\w-]+)\1/g, '"@/lib/$2"'],
];

export function exampleSource(path: string): string {
  return workspaceImports.reduce((s, [pattern, to]) => s.replace(pattern, to), readSource(path).trim());
}
