// The one Node API the theme tests use; the package doesn't depend on @types/node.
declare module "node:fs" {
  export function readFileSync(path: string, encoding: "utf8"): string;
}

interface ImportMeta {
  /** The directory of this module; Vitest sets it. */
  readonly dirname: string;
}
