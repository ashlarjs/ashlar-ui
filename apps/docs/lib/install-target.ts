/**
 * An explicit registry `target` rewritten against the consumer's aliases (ASH-92). The shadcn CLI
 * writes a plain target such as `components/ui/charts/area.tsx` to that literal path, ignoring a
 * custom `ui` alias in components.json; `@ui/charts/area.tsx` lands inside whatever folder the
 * consumer's `ui` alias names. Targets outside the aliased folders (the theme's `src/styles/...`)
 * are left as they are.
 */
export function installTarget(target: string): string {
  const m = /^(?:src\/)?(components\/ui|components|lib|hooks)\/(.+)$/.exec(target);
  if (!m) return target;
  return `@${m[1] === "components/ui" ? "ui" : m[1]}/${m[2]}`;
}
