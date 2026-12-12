import type { JSX } from "@solidjs/web";
import { createContext, createMemo, createSignal, createUniqueId, For, omit, Show, untrack, useContext } from "solid-js";
import { Tabs as KTabs } from "@kobalte/core/tabs";
import { Badge } from "./badge";
import { ChevronDownIcon } from "../icons";
import { cn } from "../lib/utils";

/*
 * The properties of a JSON Schema as a table that nests: object and array rows expand to their
 * fields, `oneOf` / `anyOf` show their options as tabs, and each row carries its type, markers
 * (required, read-only, deprecated), description, allowed values and default.
 *
 *   <SchemaTree schema={{ type: "object", required: ["symbol"], properties: { symbol: { type: "string" } } }} />
 *
 * Wide containers get three columns (property, type, description) on a header band, in the same
 * surface as SimpleTable; under 32rem of its own width each row stacks its name and type over its
 * description. Nested rows render only when opened, so a schema can be large.
 */

export type SchemaPrimitive = "string" | "number" | "integer" | "boolean" | "object" | "array" | "null";

/** The JSON Schema subset the tree reads. Anything else on the object is ignored. */
export interface SchemaNode {
  type?: SchemaPrimitive | (string & {}) | readonly (SchemaPrimitive | (string & {}))[];
  /** Names the schema in types (`Order[]`) and in option tabs. */
  title?: string;
  /** Text or rich content. */
  description?: JSX.Element;
  properties?: Record<string, SchemaNode>;
  /** Required property names (on the parent), or `true` on the property itself. */
  required?: readonly string[] | boolean;
  items?: SchemaNode;
  enum?: readonly unknown[];
  const?: unknown;
  default?: unknown;
  format?: string;
  readOnly?: boolean;
  deprecated?: boolean;
  /** Adds `| null` to the type. */
  nullable?: boolean;
  oneOf?: readonly SchemaNode[];
  anyOf?: readonly SchemaNode[];
}

/** What a render override knows about the row it draws. */
export type SchemaRowContext = {
  /** Property name; empty for an option without properties. */
  name: string;
  /** Names from the root, array levels marked with `[]`: `fills[].price`. */
  path: string;
  depth: number;
  required: boolean;
  schema: SchemaNode;
};

export type SchemaTreeLabels = {
  property: string;
  type: string;
  description: string;
  required: string;
  readOnly: string;
  deprecated: string;
  allowedValues: string;
  default: string;
  oneOf: string;
  anyOf: string;
  option: (n: number) => string;
};

const DEFAULT_LABELS: SchemaTreeLabels = {
  property: "Property",
  type: "Type",
  description: "Description",
  required: "Required",
  readOnly: "Read-only",
  deprecated: "Deprecated",
  allowedValues: "Allowed values",
  default: "Default",
  oneOf: "One of",
  anyOf: "Any of",
  option: (n) => `Option ${n}`,
};

export type SchemaTreeProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> & {
  schema: SchemaNode;
  /** Rows above this depth start open: `0` collapses everything, `Infinity` opens everything. Default 1. */
  defaultExpandDepth?: number;
  /** `auto`: columns from 32rem of the tree's own width, stacked below. `stacked`: always stacked. */
  layout?: "auto" | "stacked";
  /** Replaces the property name. */
  renderName?: (ctx: SchemaRowContext) => JSX.Element;
  /** Replaces the type label. */
  renderType?: (ctx: SchemaRowContext) => JSX.Element;
  /** Replaces the description, for example with your own Markdown renderer. */
  renderDescription?: (ctx: SchemaRowContext) => JSX.Element;
  /**
   * `markdown` renders inline Markdown in string descriptions: code, emphasis, strong and links
   * (http(s), relative and `#` only). HTML stays text. Default `text`.
   */
  descriptionFormat?: "text" | "markdown";
  /** Interface words, for other languages. */
  labels?: Partial<SchemaTreeLabels>;
};

/* -------------------------------- Type labels ------------------------------- */

const typesOf = (s: SchemaNode): string[] => {
  if (Array.isArray(s.type)) return [...s.type];
  if (typeof s.type === "string") return [s.type];
  if (s.properties) return ["object"];
  if (s.items) return ["array"];
  const sample = s.enum?.find((v) => v !== null) ?? s.const;
  if (sample !== undefined) return [Array.isArray(sample) ? "array" : typeof sample === "number" ? "number" : typeof sample];
  return [];
};

const wrapLabel = (label: string) => (label.includes(" | ") ? `(${label})` : label);

/** The short type a row shows: `string<date-time>`, `Fill[]`, `string | null`, `Market | Limit`. */
export function schemaTypeLabel(s: SchemaNode): string {
  const variants = s.oneOf ?? s.anyOf;
  let label: string;
  const types = typesOf(s);
  if (!types.length && variants?.length) label = variants.map((v) => v.title ?? schemaTypeLabel(v)).join(" | ");
  else if (!types.length) label = "any";
  else
    label = types
      .map((t) => {
        if (t === "array") return `${s.items ? wrapLabel(s.items.title ?? schemaTypeLabel(s.items)) : "any"}[]`;
        if (t === "object" && s.title) return s.title;
        return s.format && t !== "null" ? `${t}<${s.format}>` : t;
      })
      .join(" | ");
  return s.nullable && !types.includes("null") ? `${label} | null` : label;
}

/* --------------------------------- Structure -------------------------------- */

/** The level an array row opens to: its items, through any nested arrays. */
const unwrap = (s: SchemaNode) => {
  let node = s;
  let path = "";
  for (let i = 0; node.items && typesOf(node).includes("array") && i < 16; i++) {
    node = node.items;
    path += "[]";
  }
  return { node, path };
};

const optionsOf = (s: SchemaNode) =>
  s.oneOf?.length ? { kind: "oneOf" as const, options: s.oneOf } : s.anyOf?.length ? { kind: "anyOf" as const, options: s.anyOf } : null;

const hasChildren = (s: SchemaNode) => {
  const { node } = unwrap(s);
  return !!(node.properties && Object.keys(node.properties).length) || !!optionsOf(node);
};

/** Whether any row in the tree expands, so leaf names keep the chevron's column only when needed. */
function anyExpandable(s: SchemaNode, seen = new WeakSet<object>()): boolean {
  if (seen.has(s)) return false;
  seen.add(s);
  const { node } = unwrap(s);
  const opts = optionsOf(node);
  if (opts?.options.some((o) => (o.properties && Object.keys(o.properties).length) || anyExpandable(o, seen))) return true;
  return Object.values(node.properties ?? {}).some((p) => hasChildren(p) || anyExpandable(p, seen));
}

const isRequired = (parent: SchemaNode, name: string, child: SchemaNode) =>
  child.required === true || (Array.isArray(parent.required) && parent.required.includes(name));

const json = (v: unknown) => {
  try {
    return JSON.stringify(v) ?? String(v);
  } catch {
    return String(v);
  }
};

/* ------------------------------ Inline Markdown ----------------------------- */

const SAFE_HREF = /^(https?:\/\/|\/|\.{1,2}\/|#)/i;
const INLINE = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*|_[^_]+_)|(\[[^\]]+\]\([^)\s]+\))/g;

/** Code, strong, emphasis and safe links; everything else stays text. */
function InlineMarkdown(props: { text: string }) {
  const parts = createMemo(() => {
    const out: JSX.Element[] = [];
    let last = 0;
    for (const m of props.text.matchAll(INLINE)) {
      const i = m.index ?? 0;
      if (i > last) out.push(props.text.slice(last, i));
      const t = m[0];
      if (m[1]) out.push(<code>{t.slice(1, -1)}</code>);
      else if (m[2]) out.push(<strong class="font-semibold text-foreground">{t.slice(2, -2)}</strong>);
      else if (m[3]) out.push(<em>{t.slice(1, -1)}</em>);
      else {
        const [, text, href] = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(t) ?? [];
        out.push(
          SAFE_HREF.test(href ?? "") ? (
            <a href={href} class="text-foreground underline underline-offset-2 hover:no-underline">
              {text}
            </a>
          ) : (
            t
          ),
        );
      }
      last = i + t.length;
    }
    if (last < props.text.length) out.push(props.text.slice(last));
    return out;
  });
  return <>{parts()}</>;
}

/* --------------------------------- Rendering -------------------------------- */

type TreeCtx = {
  defaultExpandDepth: () => number;
  chevronColumn: () => boolean;
  renderName?: (ctx: SchemaRowContext) => JSX.Element;
  renderType?: (ctx: SchemaRowContext) => JSX.Element;
  renderDescription?: (ctx: SchemaRowContext) => JSX.Element;
  markdown: () => boolean;
  labels: () => SchemaTreeLabels;
};

const TreeContext = createContext<TreeCtx>();

// Every class that applies only with columns carries the container variant; without it the row stacks.
const rowClass = cn(
  "flex flex-col gap-1.5 border-t border-border py-2.5 ps-[calc(1rem+var(--schema-depth,0)*1rem)] pe-4",
  "@lg/schema-tree:col-span-full @lg/schema-tree:grid @lg/schema-tree:grid-cols-subgrid @lg/schema-tree:gap-0 @lg/schema-tree:p-0",
);
const cellClass = "min-w-0 @lg/schema-tree:px-4 @lg/schema-tree:py-2.5";
const nameCellClass = "@lg/schema-tree:ps-[calc(1rem+var(--schema-depth,0)*1.25rem)]";
// With an expandable row anywhere in the tree, names start after the chevron's gutter so every level lines up.
const gutterClass = "ps-5 @lg/schema-tree:ps-[calc(2.25rem+var(--schema-depth,0)*1.25rem)]";
const codeChip = "rounded-md bg-muted px-1.5 py-0.5 font-mono text-ui-sm text-foreground";
// Bare `<code>` in a description (what Markdown writes) gets the same chip; code you style yourself is left alone.
const descriptionCode =
  "[&_code:not([class])]:rounded-md [&_code:not([class])]:bg-muted [&_code:not([class])]:px-1.5 [&_code:not([class])]:py-0.5 [&_code:not([class])]:font-mono [&_code:not([class])]:text-ui-sm [&_code:not([class])]:text-foreground";
const depthStyle = (depth: number) => ({ "--schema-depth": String(depth) }) as JSX.CSSProperties;

export function SchemaTree(props: SchemaTreeProps) {
  const rest = omit(
    props,
    "schema", "defaultExpandDepth", "layout", "renderName", "renderType", "renderDescription", "descriptionFormat", "labels", "class",
  );
  const layout = () => props.layout ?? "auto";
  const labels = createMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }));
  const chevronColumn = createMemo(() => anyExpandable(props.schema));
  const root = createMemo(() => unwrap(props.schema));
  const ctx: TreeCtx = {
    defaultExpandDepth: () => props.defaultExpandDepth ?? 1,
    chevronColumn,
    get renderName() {
      return props.renderName;
    },
    get renderType() {
      return props.renderType;
    },
    get renderDescription() {
      return props.renderDescription;
    },
    markdown: () => props.descriptionFormat === "markdown",
    labels,
  };

  return (
    <TreeContext value={ctx}>
      <div
        data-slot="schema-tree"
        data-layout={layout()}
        class={cn(layout() === "auto" && "@container/schema-tree", "w-full min-w-0", props.class)}
        {...rest}
      >
        <div class="frame-xl overflow-hidden bg-card p-px shadow-border">
          <div
            role="table"
            data-slot="schema-tree-table"
            class="overflow-x-auto rounded-inner bg-card text-ui @lg/schema-tree:grid @lg/schema-tree:grid-cols-[minmax(9rem,max-content)_minmax(5rem,max-content)_minmax(12rem,1fr)]"
          >
            <div
              role="row"
              data-slot="schema-tree-header"
              class="sr-only @lg/schema-tree:not-sr-only @lg/schema-tree:col-span-full @lg/schema-tree:grid @lg/schema-tree:grid-cols-subgrid @lg/schema-tree:bg-[color-mix(in_oklab,var(--foreground)_3.5%,var(--card))]"
            >
              <For each={[labels().property, labels().type, labels().description]}>
                {(label) => (
                  <div
                    role="columnheader"
                    class="text-start font-medium text-muted-foreground @lg/schema-tree:border-b @lg/schema-tree:border-border @lg/schema-tree:px-4 @lg/schema-tree:py-2.5"
                  >
                    {label}
                  </div>
                )}
              </For>
            </div>
            <div
              role="rowgroup"
              data-slot="schema-tree-body"
              class="bg-card [&>[data-slot]:first-child]:border-t-0 @lg/schema-tree:col-span-full @lg/schema-tree:grid @lg/schema-tree:grid-cols-subgrid"
            >
              <SchemaLevel schema={root().node} depth={0} path={root().path} />
            </div>
          </div>
        </div>
      </div>
    </TreeContext>
  );
}

/** The rows of one object level, or its options when it has `oneOf` / `anyOf`. */
function SchemaLevel(props: { schema: SchemaNode; depth: number; path: string }) {
  const opts = () => optionsOf(props.schema);
  return (
    <>
      <For each={Object.entries(props.schema.properties ?? {})}>
        {([name, child]) => (
          <SchemaRow
            name={name}
            schema={child}
            depth={props.depth}
            path={props.path ? `${props.path}.${name}` : name}
            required={isRequired(props.schema, name, child)}
          />
        )}
      </For>
      <Show when={opts()}>{(o) => <SchemaOptions kind={o().kind} options={o().options} depth={props.depth} path={props.path} />}</Show>
    </>
  );
}

function SchemaRow(props: { name: string; schema: SchemaNode; depth: number; path: string; required: boolean }) {
  const tree = useContext(TreeContext);
  const expandable = () => hasChildren(props.schema);
  // Seeded from the depth once; toggling owns it afterwards.
  const [open, setOpen] = createSignal(untrack(() => props.depth < tree.defaultExpandDepth()));
  const groupId = createUniqueId();
  const row = (): SchemaRowContext => ({ name: props.name, path: props.path, depth: props.depth, required: props.required, schema: props.schema });
  const inner = () => unwrap(props.schema);
  const nameNode = () => (tree.renderName ? tree.renderName(row()) : props.name);
  const typeNode = () => (tree.renderType ? tree.renderType(row()) : schemaTypeLabel(props.schema));
  const nameClass = () =>
    cn("font-mono text-ui-sm leading-5 break-words text-foreground", props.schema.deprecated && "text-muted-foreground line-through");

  return (
    <>
      <div
        role="row"
        data-slot="schema-tree-row"
        data-depth={props.depth}
        data-expandable={expandable() || undefined}
        data-open={(expandable() && open()) || undefined}
        style={depthStyle(props.depth)}
        class={rowClass}
      >
        <div
          role="rowheader"
          data-slot="schema-tree-name"
          class={cn(cellClass, nameCellClass, tree.chevronColumn() && gutterClass, "flex flex-wrap items-center gap-x-2 gap-y-1")}
        >
          <Show when={expandable()} fallback={<span dir="ltr" class={nameClass()}>{nameNode()}</span>}>
            <button
              type="button"
              aria-expanded={open() ? "true" : "false"}
              aria-controls={open() ? groupId : undefined}
              onClick={() => setOpen((o) => !o)}
              class={cn(
                "relative -ms-5 inline-flex cursor-pointer items-center rounded-sm ps-5 pe-1 outline-none transition-colors duration-150",
                "after:absolute after:-inset-y-1 after:inset-x-0 hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring",
              )}
            >
              <ChevronDownIcon
                size={14}
                class={cn(
                  "absolute start-0.75 top-1/2 -translate-y-1/2 text-muted-foreground transition-transform duration-150 motion-reduce:transition-none",
                  !open() && "-rotate-90",
                )}
              />
              <span dir="ltr" class={nameClass()}>
                {nameNode()}
              </span>
            </button>
          </Show>
          <SchemaMarkers schema={props.schema} required={props.required} />
          <span data-slot="schema-tree-type-inline" dir="ltr" class="font-mono text-ui-sm leading-5 break-words text-muted-foreground @lg/schema-tree:hidden">
            {typeNode()}
          </span>
        </div>
        <div
          role="cell"
          data-slot="schema-tree-type"
          class={cn(cellClass, "hidden font-mono text-ui-sm leading-5 break-words text-muted-foreground @lg/schema-tree:block @lg/schema-tree:max-w-64")}
        >
          <span dir="ltr">{typeNode()}</span>
        </div>
        <div
          role="cell"
          data-slot="schema-tree-description"
          class={cn(cellClass, "flex flex-col gap-1.5 text-muted-foreground empty:hidden @lg/schema-tree:empty:flex", tree.chevronColumn() && "ps-5 @lg/schema-tree:ps-4")}
        >
          <SchemaDetails row={row()} />
        </div>
      </div>
      <Show when={expandable() && open()}>
        <div id={groupId} role="rowgroup" data-slot="schema-tree-group" class="contents">
          <SchemaLevel schema={inner().node} depth={props.depth + 1} path={`${props.path}${inner().path}`} />
        </div>
      </Show>
    </>
  );
}

function SchemaMarkers(props: { schema: SchemaNode; required: boolean }) {
  const tree = useContext(TreeContext);
  return (
    <Show when={props.required || props.schema.readOnly || props.schema.deprecated}>
      <span data-slot="schema-tree-markers" class="inline-flex flex-wrap gap-1">
        <Show when={props.required}>
          <Badge size="sm" variant="primary">
            {tree.labels().required}
          </Badge>
        </Show>
        <Show when={props.schema.readOnly}>
          <Badge size="sm" variant="outline">
            {tree.labels().readOnly}
          </Badge>
        </Show>
        <Show when={props.schema.deprecated}>
          <Badge size="sm" variant="warning-soft">
            {tree.labels().deprecated}
          </Badge>
        </Show>
      </span>
    </Show>
  );
}

/** Description, allowed values and default. Renders nothing when the schema has none. */
function SchemaDetails(props: { row: SchemaRowContext }) {
  const tree = useContext(TreeContext);
  const schema = () => props.row.schema;
  const description = createMemo(() => {
    if (tree.renderDescription) return tree.renderDescription(props.row);
    const d = schema().description;
    if (typeof d === "string") return d ? (tree.markdown() ? <InlineMarkdown text={d} /> : d) : undefined;
    return d;
  });
  const values = () => schema().enum ?? (schema().const !== undefined ? [schema().const] : undefined);
  return (
    <>
      <Show when={description() != null && description() !== ""}>
        <div class={cn("text-pretty", descriptionCode)}>{description()}</div>
      </Show>
      <Show when={values()?.length}>
        <div class="flex flex-wrap items-baseline gap-1.5 text-ui-sm">
          <span>{tree.labels().allowedValues}</span>
          <For each={values()}>
            {(v) => (
              <code dir="ltr" class={codeChip}>
                {json(v)}
              </code>
            )}
          </For>
        </div>
      </Show>
      <Show when={schema().default !== undefined}>
        <div class="flex flex-wrap items-baseline gap-1.5 text-ui-sm">
          <span>{tree.labels().default}</span>
          <code dir="ltr" class={codeChip}>
            {json(schema().default)}
          </code>
        </div>
      </Show>
    </>
  );
}

function SchemaOptions(props: { kind: "oneOf" | "anyOf"; options: readonly SchemaNode[]; depth: number; path: string }) {
  const tree = useContext(TreeContext);
  const names = createMemo(() =>
    props.options.map((o, i) => {
      const label = o.title ?? schemaTypeLabel(o);
      return props.options.some((p, j) => j !== i && (p.title ?? schemaTypeLabel(p)) === label) ? tree.labels().option(i + 1) : label;
    }),
  );
  const kindLabel = () => (props.kind === "oneOf" ? tree.labels().oneOf : tree.labels().anyOf);
  return (
    <KTabs defaultValue="0" data-slot="schema-tree-options" data-kind={props.kind} class="contents">
      <div role="row" style={depthStyle(props.depth)} class={cn(rowClass, "@lg/schema-tree:block")}>
        <div
          role="cell"
          class={cn(
            "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 @lg/schema-tree:py-1.5 @lg/schema-tree:pe-4",
            nameCellClass,
            tree.chevronColumn() && gutterClass,
          )}
        >
          <span class="text-ui-sm text-muted-foreground">{kindLabel()}</span>
          <KTabs.List aria-label={kindLabel()} class="relative flex items-center gap-3">
            <For each={names()}>
              {(label, i) => (
                <KTabs.Trigger
                  value={String(i())}
                  dir="ltr"
                  class="relative h-7 cursor-pointer font-mono text-ui-sm text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-selected:text-foreground"
                >
                  {label}
                </KTabs.Trigger>
              )}
            </For>
            <KTabs.Indicator class="absolute bottom-0 h-0.5 rounded-full bg-foreground transition-[left,width] duration-200 motion-reduce:transition-none" />
          </KTabs.List>
        </div>
      </div>
      <For each={props.options}>
        {(option, i) => (
          <KTabs.Content
            value={String(i())}
            data-slot="schema-tree-option"
            class="flex flex-col outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset @lg/schema-tree:col-span-full @lg/schema-tree:grid @lg/schema-tree:grid-cols-subgrid"
          >
            <SchemaOption option={option} depth={props.depth} path={props.path} />
          </KTabs.Content>
        )}
      </For>
    </KTabs>
  );
}

/** One option: its properties as rows, or (for a scalar or array option) a single row with its type and details. */
function SchemaOption(props: { option: SchemaNode; depth: number; path: string }) {
  const tree = useContext(TreeContext);
  const inner = () => unwrap(props.option);
  const row = (): SchemaRowContext => ({ name: "", path: props.path, depth: props.depth, required: false, schema: props.option });
  return (
    <Show
      when={!((inner().node.properties && Object.keys(inner().node.properties!).length) || optionsOf(inner().node))}
      fallback={<SchemaLevel schema={inner().node} depth={props.depth} path={`${props.path}${inner().path}`} />}
    >
      <div role="row" data-slot="schema-tree-row" data-depth={props.depth} style={depthStyle(props.depth)} class={rowClass}>
        <div role="rowheader" class={cn(cellClass, nameCellClass, tree.chevronColumn() && gutterClass, "flex flex-wrap items-center gap-2")}>
          <span dir="ltr" class="font-mono text-ui-sm leading-5 text-foreground">
            {tree.renderType ? tree.renderType(row()) : schemaTypeLabel(props.option)}
          </span>
          <SchemaMarkers schema={props.option} required={false} />
        </div>
        <div role="cell" class={cn(cellClass, "hidden @lg/schema-tree:block")} />
        <div
          role="cell"
          class={cn(cellClass, "flex flex-col gap-1.5 text-muted-foreground empty:hidden @lg/schema-tree:empty:flex", tree.chevronColumn() && "ps-5 @lg/schema-tree:ps-4")}
        >
          <SchemaDetails row={row()} />
        </div>
      </div>
    </Show>
  );
}
