// AshlarUI Pro lives in a private sibling checkout: ../ashlar-ui-pro from the repo root, or
// ASHLARUI_PRO_DIR (D-012). When it is there, `@ashlarui-pro/*` points at it and Pro pages get live
// demos; when it isn't, `@ashlarui-pro/*` points at ./pro-stub and Pro pages show a placeholder.
// Either way no Pro source, install command or /r JSON reaches the build. Used by vite.config.ts
// and scripts/generate.ts.

import fs from "node:fs";
import path from "node:path";

const here = import.meta.dirname;

export const PRO_DIR = path.resolve(
  process.env.ASHLARUI_PRO_DIR || path.join(here, "../../../ashlar-ui-pro"),
);
export const HAS_PRO = fs.existsSync(path.join(PRO_DIR, "registry.json"));
/** What `@ashlarui-pro/` resolves to. */
export const PRO_ROOT = HAS_PRO ? PRO_DIR : path.join(here, "pro-stub");

const UI = path.resolve(here, "../../packages/ui/src");

/**
 * Pro files import the free packages by name. Pin those names to this workspace's source, so
 * there is one copy of every module wherever the importer lives.
 */
export const proAliases = [
  { find: /^@ashlarui-pro\//, replacement: `${PRO_ROOT}/` },
  ...(HAS_PRO
    ? [
        {
          find: /^@ashlar-ui\/pro\/components\/(.+)$/,
          replacement: `${PRO_DIR}/src/components/$1.tsx`,
        },
        // Locale files are .ts; match them before the .tsx components.
        { find: /^@ashlar-ui\/ui\/components\/locales\/(.+)$/, replacement: `${UI}/components/locales/$1.ts` },
        { find: /^@ashlar-ui\/ui\/components\/(.+)$/, replacement: `${UI}/components/$1.tsx` },
        { find: /^@ashlar-ui\/ui\/icons$/, replacement: `${UI}/icons/index.tsx` },
        { find: /^@ashlar-ui\/ui\/lib\/nav-menu$/, replacement: `${UI}/lib/nav-menu.tsx` },
        { find: /^@ashlar-ui\/ui\/lib\/(.+)$/, replacement: `${UI}/lib/$1.ts` },
        {
          find: /^@ashlar-ui\/core\/control-size$/,
          replacement: path.resolve(here, "../../packages/core/src/control-size.ts"),
        },
      ]
    : []),
];
