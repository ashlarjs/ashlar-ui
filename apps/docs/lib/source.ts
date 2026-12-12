import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/** Repository root; `astro dev` and `astro build` run from apps/docs. */
export const REPO_ROOT = resolve(process.cwd(), "../..");

/** Read a repo-relative file at build time. */
export function readSource(path: string): string {
  return readFileSync(resolve(REPO_ROOT, path), "utf8");
}

/** The example files for an item: its main demo and each named example. */
export function demoPath(name: string, id?: string) {
  return id ? `apps/docs/registry/examples/${name}/${id}.tsx` : `apps/docs/registry/examples/${name}-demo.tsx`;
}
