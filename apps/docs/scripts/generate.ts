// Writes one MDX page per component into src/routes/docs/(components)/, from the
// registry (name, title, description, category), the hand-written docs in
// content/docs/<name>.ts and the examples in registry/examples. Pro items (content/pro-items.json)
// get pages from the private Pro checkout's docs/ and examples/ when it is there, with live demos
// and never their source or an install command, and a placeholder when it isn't (D-012).
//
//   node scripts/generate.ts

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { HAS_PRO, PRO_ROOT } from "../pro.ts";
import { isTriggerOnlySource } from "./trigger-only.ts";

const SITE = "https://ashlarui.com";
const root = path.resolve(import.meta.dirname, "..");
const ashlarUi = path.resolve(root, "../..");
const docsApp = root;
const out = path.join(root, "src/routes/docs/(components)");

type PropDoc = {
  name: string;
  type: string;
  default?: string;
  description?: string;
  required?: boolean;
};
type PartDoc = {
  name: string;
  description?: string;
  extends?: string;
  props: PropDoc[];
  dataAttributes?: { name: string; description: string }[];
};
type ComponentDoc = {
  whenToUse?: string[];
  whenNotToUse?: string[];
  accessibility?: string[];
  keyboard?: { keys: string; action: string }[];
  rtl?: boolean;
  usage: { imports: string; code: string };
  composition?: string;
  examples: { id: string; title: string; description?: string }[];
  api: PartDoc[];
  notes?: { title: string; body: string }[];
};
type RegistryItem = {
  name: string;
  type: string;
  title: string;
  description?: string;
  meta?: { category?: string; pro?: boolean };
  dependencies?: string[];
  registryDependencies?: string[];
  files?: { path: string; type: string; target?: string }[];
};

/** Where a registry file lands in the user's project, for the Manual install list. */
function installPath(f: { path: string; target?: string }): string {
  if (f.target) return f.target.replace(/^src\//, "");
  const rel = f.path.replace(/^packages\/(ui|core)\/src\//, "");
  return rel.startsWith("components/") ? rel.replace(/^components\//, "components/ui/") : rel;
}

const fileLines = (f: { path: string; target?: string }) => ({
  path: installPath(f),
  lines: fs.readFileSync(path.join(ashlarUi, f.path), "utf8").trimEnd().split("\n").length,
});

/** Every registry item `item` builds on, dependencies before dependents, without `item` itself. */
function closure(item: RegistryItem): RegistryItem[] {
  const all = registry.items as RegistryItem[];
  const seen = new Set<string>([item.name]);
  const out: RegistryItem[] = [];
  const visit = (name: string) => {
    if (seen.has(name)) return;
    seen.add(name);
    const dep = all.find((i) => i.name === name);
    if (!dep) return;
    for (const d of dep.registryDependencies ?? []) visit(d);
    out.push(dep);
  };
  for (const d of item.registryDependencies ?? []) visit(d);
  return out;
}

const setupHref = (i: RegistryItem) =>
  i.name === "theme"
    ? "/docs/theming"
    : i.type === "registry:ui" || i.type === "registry:block"
      ? `/docs/${i.name}`
      : undefined;

/** The Install section: the CLI line, or each step by hand over the whole dependency tree. */
function installSection(item: RegistryItem): string {
  const setup = closure(item);
  const deps = [...new Set([item, ...setup].flatMap((i) => i.dependencies ?? []))];
  const theme = setup.find((i) => i.name === "theme");
  const globals = theme?.files?.map(installPath).find((p) => p.endsWith("/globals.css")) ?? null;
  const props = {
    deps,
    setup: setup
      .filter((i) => i.files?.length)
      .map((i) => {
        const href = setupHref(i);
        return { name: i.name, title: i.title, ...(href && { href }), files: i.files!.map(fileLines) };
      }),
    files: (item.files ?? []).map(fileLines),
    globals,
  };
  const attrs = Object.entries(props).map(([k, v]) => `${k}={${JSON.stringify(v)}}`).join(" ");
  return `<Install name="${item.name}" ${attrs} />`;
}

/** Examples import the workspace packages; on the page they show the paths users install to. */
const INSTALLED_IMPORTS: [RegExp, string][] = [
  [/(["'])@ashlar-ui\/core\/control-size\1/g, '"@/lib/control-size"'],
  [/(["'])@ashlar-ui\/genui\1/g, '"@/components/ui/genui"'],
  [/(["'])@ashlar-ui\/ui\/icons\1/g, '"@/components/ui/icons"'],
  [/(["'])@ashlar-ui\/ui\/components\/((?:[\w-]+\/)*[\w-]+)\1/g, '"@/components/ui/$2"'],
  [/(["'])@ashlar-ui\/ui\/lib\/nav-menu\1/g, '"@/components/ui/nav-menu"'],
];
const installedSource = (file: string) =>
  INSTALLED_IMPORTS.reduce(
    (s, [re, to]) => s.replace(re, to),
    fs.readFileSync(file, "utf8").trim(),
  );

/** Categories whose studio stage is taller, as on the Astro site. */
const SPACIOUS = new Set(["Templates", "Blocks", "Charts", "Data", "Effects"]);
/** Items whose examples already draw a device, so the studio offers no device views around them. */
const NO_DEVICES = new Set(["device-frame"]);

/** Categories whose default demo is shown again right to left, as on ashlarui.com. */
const RTL_CATEGORIES = new Set(["Forms", "Navigation", "Overlays", "Data"]);

/**
 * The docs' inline text is Markdown with `code` and [links](/docs/x/). Outside code spans,
 * escape what MDX would read as JSX or expressions; in table cells, also the pipe.
 */
function inline(text = "", cell = false): string {
  const parts = text.replace(/\s*\n\s*/g, " ").split(/(`[^`]*`)/);
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return cell ? part.replace(/\|/g, "\\|") : part;
      return part
        .replace(/[{}<>]/g, (c) => `\\${c}`)
        .replace(/\]\(\/docs\/([a-z0-9-]+)\/?\)/g, "](/docs/$1)")
        .replace(/\|/g, cell ? "\\|" : "|");
    })
    .join("");
}

const code = (value: string, cell = true) =>
  value ? "`" + (cell ? value.replace(/\|/g, "\\|") : value) + "`" : "";

function fence(source: string, lang: string): string {
  const ticks = source.includes("```") ? "````" : "```";
  return `${ticks}${lang}\n${source}\n${ticks}`;
}

const yaml = (value: string) => JSON.stringify(value);

/**
 * A Pro item's Code section. Buyer sign-in fills [data-pro-code] with the item's code for a buyer
 * with an active licence; the build never contains Pro source.
 */
const proCode = (name: string) =>
  [
    "## Code",
    `<div data-pro-code="${name}" class="not-typeset flex flex-col gap-2">`,
    '  <p class="text-ui text-muted-foreground"><span class="font-medium text-foreground">Get Pro.</span> The source of this Pro item comes with AshlarUI Pro, which is not on sale yet.</p>',
    '  <p data-pro-status class="text-ui-sm text-muted-foreground"><a href="/account" class="font-medium text-foreground underline underline-offset-4">Bought AshlarUI Pro? Sign in to see the code.</a></p>',
    "</div>",
  ].join("\n");

function page(item: RegistryItem, doc: ComponentDoc): string {
  const category = item.meta?.category ?? "Display";
  const pro = !!item.meta?.pro;
  // Free examples live in registry/examples; Pro ones in the Pro checkout, imported through @ashlarui-pro.
  const exampleDir = pro
    ? path.join(PRO_ROOT, "examples")
    : path.join(docsApp, "registry/examples");
  const importBase = pro ? "@ashlarui-pro/examples" : "@/registry/examples";
  const demoFile = path.join(exampleDir, `${item.name}-demo.tsx`);
  const hasDemo = fs.existsSync(demoFile);
  const examples = doc.examples.filter((ex) =>
    fs.existsSync(path.join(exampleDir, item.name, `${ex.id}.tsx`)),
  );

  const imports = [
    'import ComponentStudio from "@/components/docs/component-studio.tsx";',
    'import { Demo } from "@/components/docs/demo.tsx";',
    'import { Install } from "@/components/docs/install.tsx";',
    'import { inlinePlain } from "@/lib/inline.ts";',
    'import { Preview } from "../../../components/preview.tsx";',
  ];

  // The studio: the main demo and every named example on one stage, each with its source.
  const entries = [
    ...(hasDemo
      ? [
          {
            key: item.name,
            title: "Default",
            file: `${item.name}-demo.tsx`,
            source: pro ? "" : installedSource(demoFile),
          },
        ]
      : []),
    ...examples.map((ex) => ({
      key: `${item.name}/${ex.id}`,
      title: ex.title,
      description: ex.description,
      file: `${item.name}/${ex.id}.tsx`,
      source: pro ? "" : installedSource(path.join(exampleDir, item.name, `${ex.id}.tsx`)),
    })),
  ];
  const entryCode = entries.map(
    (e) =>
      `  { key: ${yaml(e.key)}, title: ${yaml(e.title)}, ` +
      ("description" in e && e.description
        ? `description: inlinePlain(${yaml(e.description)}), `
        : "") +
      (e.source ? `source: ${yaml(e.source)}, ` : "") +
      // Decided here so trigger-only examples are grouped in the server-rendered page (Pro, with
      // no source, is still measured in the browser).
      (e.source ? `trigger: ${isTriggerOnlySource(e.source)}, ` : "") +
      // Each page imports only its own demos.
      `load: () => import(${yaml(`${importBase}/${e.file}`)}) },`,
  );
  imports.push("", "export const entries = [", ...entryCode, "];");

  const body: string[] = [];
  if (entries.length) {
    const spacious = (SPACIOUS.has(category) ? " spacious" : "") + (NO_DEVICES.has(item.name) ? " devices={false}" : "");
    body.push(
      `<div class="not-typeset">\n  <ComponentStudio name="${item.name}"${spacious}${pro ? " pro" : ""} entries={entries} />\n</div>`,
    );
  }

  if (pro) body.push(proCode(item.name));
  else body.push("## Install", installSection(item));

  body.push("## Usage", fence(`${doc.usage.imports.trim()}\n\n${doc.usage.code.trim()}`, "tsx"));
  if (doc.composition) body.push(fence(doc.composition.trim(), "txt"));

  if (doc.whenToUse?.length || doc.whenNotToUse?.length) {
    body.push("## When to use");
    if (doc.whenToUse?.length) body.push(doc.whenToUse.map((l) => `- ${inline(l)}`).join("\n"));
    if (doc.whenNotToUse?.length)
      body.push("Not for:", doc.whenNotToUse.map((l) => `- ${inline(l)}`).join("\n"));
  }

  if (hasDemo && (doc.rtl ?? RTL_CATEGORIES.has(category))) {
    body.push(
      "## Right to left",
      'The same demo inside `dir="rtl"`: logical properties flip padding, icons and keyboard direction.',
      `<Preview dir="rtl">\n  <Demo id="${item.name}" load={entries[0].load} />\n</Preview>`,
    );
  }

  if (doc.api.length) {
    body.push("## API");
    for (const part of doc.api) {
      body.push(`### ${part.name}`);
      const lead = [
        part.description ? inline(part.description) : "",
        part.extends ? `Takes every prop of ${code(part.extends, false)} as well.` : "",
      ].filter(Boolean);
      if (lead.length) body.push(lead.join(" "));
      if (part.props.length) {
        body.push(
          [
            "| Prop | Type | Default | Description |",
            "| --- | --- | --- | --- |",
            ...part.props.map(
              (p) =>
                `| ${code(p.name)}${p.required ? " <Required />" : ""} | ${code(p.type)} | ${code(p.default ?? "")} | ${inline(p.description, true)} |`,
            ),
          ].join("\n"),
        );
      }
      if (part.dataAttributes?.length) {
        body.push(
          [
            "| Data attribute | Description |",
            "| --- | --- |",
            ...part.dataAttributes.map(
              (d) => `| ${code(d.name)} | ${inline(d.description, true)} |`,
            ),
          ].join("\n"),
        );
      }
    }
  }

  if (doc.accessibility?.length || doc.keyboard?.length) {
    body.push("## Accessibility");
    if (doc.accessibility?.length)
      body.push(doc.accessibility.map((l) => `- ${inline(l)}`).join("\n"));
    if (doc.keyboard?.length) {
      body.push(
        [
          "| Keys | Action |",
          "| --- | --- |",
          ...doc.keyboard.map((k) => `| ${code(k.keys)} | ${inline(k.action, true)} |`),
        ].join("\n"),
      );
    }
  }

  if (doc.notes?.length) {
    body.push("## Notes");
    for (const note of doc.notes) body.push(`### ${inline(note.title)}`, inline(note.body));
  }

  return [
    "---",
    `title: ${yaml(item.title)}`,
    `description: ${yaml(item.description ?? "")}`,
    `group: ${yaml(category)}`,
    "---",
    "",
    imports.join("\n"),
    "",
    body.join("\n\n"),
    "",
  ].join("\n");
}

/** A Pro item's page in a build without the Pro checkout: what it is, and no demo. */
function proPlaceholder(item: RegistryItem): string {
  return [
    "---",
    `title: ${yaml(item.title)}`,
    `description: ${yaml(item.description ?? "")}`,
    `group: ${yaml(item.meta?.category ?? "Display")}`,
    "---",
    "",
    "An AshlarUI Pro item. This build has no Pro checkout, so its live demo is only on ashlarui.com.",
    "",
    proCode(item.name),
    "",
  ].join("\n");
}

const registry = JSON.parse(
  fs.readFileSync(path.join(ashlarUi, "packages/registry/registry.json"), "utf8"),
) as { items: RegistryItem[] };
const items = registry.items.filter((i) => i.type === "registry:ui" || i.type === "registry:block");

fs.mkdirSync(out, { recursive: true });

const nextFiles = new Map<string, string>();
let written = 0;
let changed = 0;
const missing: string[] = [];
for (const item of items) {
  const file = path.join(docsApp, "content/docs", `${item.name}.ts`);
  if (!fs.existsSync(file)) {
    missing.push(item.name);
    continue;
  }
  const doc = ((await import(pathToFileURL(file).href)) as { default: ComponentDoc }).default;
  nextFiles.set(`${item.name}.mdx`, page(item, doc));
  written++;
}

const proItems = JSON.parse(
  fs.readFileSync(path.join(docsApp, "content/pro-items.json"), "utf8"),
) as RegistryItem[];
for (const item of proItems) {
  const file = path.join(PRO_ROOT, "docs", `${item.name}.ts`);
  const text = fs.existsSync(file)
    ? page(item, ((await import(pathToFileURL(file).href)) as { default: ComponentDoc }).default)
    : proPlaceholder(item);
  nextFiles.set(`${item.name}.mdx`, text);
}

// Diff-write so running generate while `vp dev` is open doesn't unlink/recreate 196 files and
// trigger hundreds of Vite SSR reloads.
for (const existing of fs.readdirSync(out)) {
  if (!nextFiles.has(existing)) {
    fs.rmSync(path.join(out, existing), { recursive: true, force: true });
    changed++;
  }
}
for (const [name, content] of nextFiles) {
  const target = path.join(out, name);
  if (!fs.existsSync(target) || fs.readFileSync(target, "utf8") !== content) {
    fs.writeFileSync(target, content);
    changed++;
  }
}

console.log(
  `generate: ${written} component pages, ${proItems.length} Pro (${HAS_PRO ? "live demos" : "placeholders: no Pro checkout"}, ${changed} updated)` +
    (missing.length ? ` (no docs yet: ${missing.join(", ")})` : ""),
);
