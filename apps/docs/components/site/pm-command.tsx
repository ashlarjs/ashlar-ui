import { CommandGroup } from "@ashlar-ui/ui/components/command-copy";

const MANAGERS = ["pnpm", "npm", "yarn", "bun"] as const;
type Manager = (typeof MANAGERS)[number];
/** Rewrite a pnpm command for another package manager. */
function convert(cmd: string, pm: Manager): string {
  if (pm === "pnpm") return cmd;
  const dlx = { npm: "npx", yarn: "yarn dlx", bun: "bunx --bun" }[pm];
  const add = { npm: "npm install", yarn: "yarn add", bun: "bun add" }[pm];
  return cmd
    .replace(/^pnpm dlx /, `${dlx} `)
    .replace(/^pnpm add -D /, `${add} -D `)
    .replace(/^pnpm add /, `${add} `)
    .replace(/^pnpm install$/, `${pm} install`)
    .replace(/^pnpm /, `${pm} `);
}

/**
 * A shell command with pnpm / npm / yarn / bun tabs. The choice is remembered and shared by
 * every command on the page (and other tabs).
 */
export default function PmCommand(props: { command: string }) {
  return (
    <CommandGroup
      class="not-typeset bg-shell shadow-none [&_[role=tabpanel]>div]:bg-transparent [&_[role=tabpanel]>div]:shadow-none"
      storageKey="package-manager"
      items={MANAGERS.map((m) => ({ value: m, command: convert(props.command, m) }))}
    />
  );
}
