import type { ComponentDoc } from "./doc-types";

/**
 * Docs pages by item name: content/docs/*.ts, plus Pro pages from the private checkout
 * (`@ashlar-pro/docs`, empty when the build points that alias at pro-stub).
 */
const modules = {
  ...import.meta.glob<{ default: ComponentDoc }>("../content/docs/*.ts", { eager: true }),
  ...import.meta.glob<{ default: ComponentDoc }>("@ashlar-pro/docs/*.ts", { eager: true }),
};

const byName = new Map(Object.entries(modules).map(([path, mod]) => [path.split("/").pop()!.replace(/\.ts$/, ""), mod.default]));

export function docFor(name: string): ComponentDoc | undefined {
  return byName.get(name);
}
