import type { JSX } from "@solidjs/web";
import { children as resolveChildren, createMemo, createSignal, For, omit, onCleanup, Show, untrack } from "solid-js";
import { cva } from "class-variance-authority";
import { ChevronDownIcon, FileIcon, FolderIcon, FolderOpenIcon } from "../icons";
import { cn } from "../lib/utils";
import { useLocale } from "./locale-provider";

/*
 * Files and folders, laid out like an editor's explorer.
 *
 *   <FileTree defaultExpanded={["src"]}>
 *     <FileTreeFolder name="src">
 *       <FileTreeFile name="index.ts" />
 *     </FileTreeFolder>
 *     <FileTreeFile name="package.json" />
 *   </FileTree>
 *
 * <FileTreeFolder> and <FileTreeFile> only describe nodes; <FileTree> reads them (or `items`) into
 * one flattened, keyboard-navigable list (WAI-ARIA tree pattern, roving tabindex, typeahead). Rows
 * draw trunk guides and curved elbows under open folders; a file skips the chevron's column so its
 * icon lines up under folder icons at the same level.
 */

export type FileTreeNode = {
  value: string;
  name: string;
  type: "file" | "folder";
  icon?: JSX.Element;
  /** Trailing content (status dot, size, badge). */
  meta?: JSX.Element;
  disabled?: boolean;
  class?: string;
  children?: FileTreeNode[];
};

/** Input shape for `items` and the declarative parts: `value` defaults to the path from the root (`parent/name`). */
export type FileTreeItem = Omit<FileTreeNode, "value" | "children"> & { value?: string; children?: FileTreeItem[] };

export type FileTreeFolderProps = Omit<FileTreeItem, "type" | "children"> & { children?: JSX.Element };
export type FileTreeFileProps = Omit<FileTreeItem, "type" | "children">;

const NODE = Symbol("file-tree-node");
type Descriptor = { [NODE]: true; type: "file" | "folder"; props: FileTreeFolderProps };

/** Declarative folder: describes a node for <FileTree> and renders nothing on its own. */
export function FileTreeFolder(props: FileTreeFolderProps): JSX.Element {
  return { [NODE]: true, type: "folder", props } as Descriptor as unknown as JSX.Element;
}

/** Declarative file: describes a node for <FileTree> and renders nothing on its own. */
export function FileTreeFile(props: FileTreeFileProps): JSX.Element {
  return { [NODE]: true, type: "file", props } as Descriptor as unknown as JSX.Element;
}

function readNodes(value: unknown): FileTreeItem[] {
  if (Array.isArray(value)) return value.flatMap(readNodes);
  if (typeof value === "function") return readNodes((value as () => unknown)());
  if (!value || typeof value !== "object" || !(NODE in value)) return [];
  const d = value as Descriptor;
  const { children, ...rest } = omit(d.props, "children") as FileTreeFolderProps;
  void children;
  return [{ ...rest, type: d.type, children: d.type === "folder" ? readNodes(d.props.children) : undefined }];
}

/** Fill in missing values with the node's path; duplicate values warn. */
function resolveNodes(items: FileTreeItem[], parent: string | null = null, seen = new Set<string>()): FileTreeNode[] {
  return items.map((item) => {
    const value = item.value ?? (parent === null ? item.name : `${parent}/${item.name}`);
    if (seen.has(value)) console.warn(`FileTree: two nodes share the value "${value}". Give one a unique \`value\`.`);
    seen.add(value);
    const { children, ...rest } = item;
    return { ...rest, value, children: children ? resolveNodes(children, value, seen) : undefined };
  });
}

type Row = { node: FileTreeNode; depth: number; parent: string | null; pos: number; size: number; isLast: boolean; guides: boolean[] };

function flatten(nodes: FileTreeNode[], open: ReadonlySet<string>, depth = 0, parent: string | null = null, guides: boolean[] = []): Row[] {
  return nodes.flatMap((node, i) => {
    const isLast = i === nodes.length - 1;
    const row: Row = { node, depth, parent, pos: i + 1, size: nodes.length, isLast, guides };
    if (node.type !== "folder" || !open.has(node.value) || !node.children?.length) return [row];
    return [row, ...flatten(node.children, open, depth + 1, node.value, [...guides, !isLast])];
  });
}

function siblingsOf(nodes: FileTreeNode[], value: string): FileTreeNode[] | null {
  for (const n of nodes) {
    if (n.value === value) return nodes;
    if (n.children) {
      const hit = siblingsOf(n.children, value);
      if (hit) return hit;
    }
  }
  return null;
}

/** File-type tint by kind. */
const KINDS = {
  ts: "text-tag-blue-text",
  js: "text-tag-yellow-text",
  code: "text-tag-blue-text",
  markup: "text-tag-orange-text",
  style: "text-tag-purple-text",
  text: "text-tag-green-text",
  image: "text-tag-orange-text",
  shell: "text-tag-green-text",
  readme: "text-tag-green-text",
  file: "text-muted-foreground",
} as const;

const EXT: Record<string, keyof typeof KINDS> = {
  ts: "ts", tsx: "ts", mts: "ts", cts: "ts",
  js: "js", jsx: "js", mjs: "js", cjs: "js",
  py: "code", go: "code", rs: "code", rb: "code", java: "code", kt: "code", swift: "code", c: "code", h: "code",
  cpp: "code", cs: "code", php: "code", vue: "code", svelte: "code", astro: "code", sql: "code",
  html: "markup", htm: "markup", xml: "markup", mdx: "markup",
  css: "style", scss: "style", sass: "style", less: "style",
  md: "text", txt: "text", rst: "text",
  png: "image", jpg: "image", jpeg: "image", gif: "image", webp: "image", avif: "image", svg: "image", ico: "image",
  sh: "shell", bash: "shell", zsh: "shell", fish: "shell", ps1: "shell", bat: "shell", cmd: "shell",
};

/** The tint class the tree gives a file icon, by name (extension, README, Dockerfile). */
export function getFileKind(name: string): { class: string } {
  const lower = name.toLowerCase();
  if (lower.startsWith("readme")) return { class: KINDS.readme };
  if (lower === "dockerfile" || lower.startsWith("docker-compose")) return { class: KINDS.shell };
  if (lower.startsWith(".env") || /^[a-z0-9-]+\.config\.[cm]?[jt]s$/.test(lower)) return { class: KINDS.file };
  const dot = lower.lastIndexOf(".");
  return { class: KINDS[EXT[dot === -1 ? "" : lower.slice(dot + 1)] ?? "file"] };
}

/** Start padding of a depth-0 row, px. */
const PAD = { default: 8, sm: 6 } as const;
/** Chevron (16px) + gap (4px): how far a file's icon sits in, so it lines up with folder icons. */
const CHEVRON = 20;

/** `default` takes the surface it sits on; `card` raises its own. `ghost` is the same as `default`. */
export const fileTreeVariants = cva("group/file-tree relative flex min-w-0 flex-col text-foreground", {
  variants: {
    variant: { default: "", ghost: "", card: "frame-2xl frame-p-2.5 bg-card shadow-raised" },
    size: { default: "gap-0.5 text-ui-lg", sm: "text-ui" },
  },
  defaultVariants: { variant: "default", size: "default" },
});

export type FileTreeProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children" | "onChange"> & {
  children?: JSX.Element;
  /** Data alternative to declarative children. */
  items?: FileTreeItem[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string, node: FileTreeNode) => void;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  /** Called when a file (not a folder) is activated with Enter or a click. */
  onOpenFile?: (node: FileTreeNode) => void;
  /** Indent per level, px (20, or 12 at `size="sm"`). */
  indent?: number;
  variant?: "default" | "ghost" | "card";
  /** Row size: `default` 32px rounded rows, `sm` 24px editor-density rows. */
  size?: "default" | "sm";
  /** Accessible name. Defaults to the locale's "Files". */
  label?: string;
};

export function FileTree(props: FileTreeProps) {
  const locale = useLocale();
  const rest = omit(
    props,
    "children", "items", "value", "defaultValue", "onValueChange", "expanded", "defaultExpanded", "onExpandedChange",
    "onOpenFile", "indent", "variant", "size", "label", "class", "aria-label",
  );
  const size = () => props.size ?? "default";
  const indent = () => props.indent ?? (size() === "sm" ? 12 : 20);
  const [innerValue, setInnerValue] = createSignal<string | null>(untrack(() => props.defaultValue) ?? null);
  const [innerExpanded, setInnerExpanded] = createSignal<string[]>(untrack(() => props.defaultExpanded) ?? []);
  const selected = () => (props.value === undefined ? innerValue() : props.value);
  const expandedList = () => props.expanded ?? innerExpanded();
  const open = createMemo(() => new Set(expandedList()));
  const kids = resolveChildren(() => props.children);
  const nodes = createMemo(() => resolveNodes(props.items ?? readNodes(kids.toArray())));
  const rows = createMemo(() => flatten(nodes(), open()));
  // Rows render by value, so a row keeps its element (and focus) when folders open or close above it.
  const byValue = createMemo(() => new Map(rows().map((r) => [r.node.value, r])));
  const values = createMemo(() => rows().map((r) => r.node.value));

  // Follows the selection until the keyboard moves focus elsewhere.
  const [focused, setFocused] = createSignal<string | null>(() => selected());
  const refs = new Map<string, HTMLDivElement>();
  let typed = { text: "", timer: 0 };

  // Keep one real row tabbable, also after a collapse removed the focused one.
  const tabbable = () => {
    const f = focused();
    return f !== null && byValue().has(f) ? f : (rows()[0]?.node.value ?? null);
  };

  const focusRow = (id: string) => {
    setFocused(id);
    const el = refs.get(id);
    if (el) el.focus();
    else requestAnimationFrame(() => refs.get(id)?.focus());
  };
  const setExpanded = (next: string[]) => {
    if (props.expanded === undefined) setInnerExpanded(next);
    props.onExpandedChange?.(next);
  };
  const toggle = (id: string, force?: boolean) => {
    const next = new Set(expandedList());
    if (force ?? !next.has(id)) next.add(id);
    else next.delete(id);
    setExpanded(Array.from(next));
  };
  const activate = (row: Row) => {
    if (row.node.disabled) return;
    if (props.value === undefined) setInnerValue(row.node.value);
    props.onValueChange?.(row.node.value, row.node);
    if (row.node.type === "folder") toggle(row.node.value);
    else props.onOpenFile?.(row.node);
  };

  const onKeyDown = (e: KeyboardEvent, row: Row) => {
    const list = rows();
    const i = list.findIndex((r) => r.node.value === row.node.value);
    const isFolder = row.node.type === "folder";
    const isOpen = open().has(row.node.value);
    const next = list[i + 1];
    const go = (r: Row | undefined) => {
      if (!r) return;
      e.preventDefault();
      focusRow(r.node.value);
    };
    switch (e.key) {
      case "ArrowDown":
        return go(next);
      case "ArrowUp":
        return go(list[i - 1]);
      case "Home":
        return go(list[0]);
      case "End":
        return go(list[list.length - 1]);
      case "ArrowRight":
        e.preventDefault();
        if (!isFolder || row.node.disabled) return;
        if (!isOpen) toggle(row.node.value, true);
        else if (next?.parent === row.node.value) focusRow(next.node.value);
        return;
      case "ArrowLeft":
        e.preventDefault();
        if (isFolder && isOpen && !row.node.disabled) toggle(row.node.value, false);
        else if (row.parent) focusRow(row.parent);
        return;
      case "Enter":
      case " ":
        e.preventDefault();
        return activate(row);
      case "*": {
        // Expand every sibling folder (WAI-ARIA tree convention).
        e.preventDefault();
        const nextOpen = new Set(expandedList());
        for (const s of siblingsOf(nodes(), row.node.value) ?? []) if (s.type === "folder" && !s.disabled) nextOpen.add(s.value);
        setExpanded(Array.from(nextOpen));
        return;
      }
    }
    // Typeahead: jump to the next visible row whose name starts with the typed text.
    if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      window.clearTimeout(typed.timer);
      typed.text += e.key.toLowerCase();
      typed.timer = window.setTimeout(() => (typed.text = ""), 600);
      const order = [...list.slice(i + (typed.text.length === 1 ? 1 : 0)), ...list.slice(0, i + 1)];
      const hit = order.find((r) => r.node.name.toLowerCase().startsWith(typed.text));
      if (hit) {
        e.preventDefault();
        focusRow(hit.node.value);
      }
    }
  };
  onCleanup(() => clearTimeout(typed.timer));

  return (
    <div
      role="tree"
      data-slot="file-tree"
      data-variant={props.variant ?? "default"}
      data-size={size()}
      aria-label={props["aria-label"] ?? props.label ?? locale.labels.files}
      class={cn(fileTreeVariants({ variant: props.variant, size: size() }), props.class)}
      {...rest}
    >
      <For each={values()}>
        {(value) => {
          const row = () => byValue().get(value)!;
          const node = () => row().node;
          const isFolder = () => node().type === "folder";
          const isOpen = () => isFolder() && open().has(value);
          const isSelected = () => selected() === value;
          const pad = () => PAD[size()];
          const lineX = (d: number) => pad() + d * indent() + 7;
          const gapBleed = () => (size() === "default" ? 2 : 0);
          const parentX = () => (row().depth > 0 ? lineX(row().depth - 1) : 0);
          const elbowW = () => Math.max(pad() + row().depth * indent() + (isFolder() ? -2 : CHEVRON - 4) - parentX(), 6);
          const elbowR = () => Math.min(size() === "sm" ? 4 : 6, Math.max(elbowW() - 1, 2));
          onCleanup(() => refs.delete(value));
          return (
            <div
              ref={(el) => void refs.set(value, el)}
              role="treeitem"
              aria-level={row().depth + 1}
              aria-posinset={row().pos}
              aria-setsize={row().size}
              aria-selected={isSelected() ? "true" : "false"}
              aria-expanded={isFolder() ? (isOpen() ? "true" : "false") : undefined}
              aria-disabled={node().disabled ? "true" : undefined}
              tabindex={tabbable() === value ? 0 : -1}
              data-slot="file-tree-item"
              data-type={node().type}
              data-selected={isSelected() ? "" : undefined}
              onFocus={(e) => e.target === e.currentTarget && setFocused(value)}
              onKeyDown={(e) => e.target === e.currentTarget && onKeyDown(e, row())}
              onClick={() => {
                setFocused(value);
                activate(row());
              }}
              style={{ "padding-inline-start": `${pad() + row().depth * indent() + (isFolder() ? 0 : CHEVRON)}px` }}
              class={cn(
                "relative flex shrink-0 cursor-pointer items-center gap-2 pe-2.5 outline-none select-none transition-colors duration-instant hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                size() === "sm" ? "h-6" : "h-8 rounded-lg",
                "group-data-[variant=card]/file-tree:rounded-inner",
                // The selected row reads as selected: the neutral row-active fill.
                "data-selected:bg-fill-active data-selected:text-foreground",
                node().disabled && "cursor-not-allowed opacity-45 hover:bg-transparent",
                node().class,
              )}
            >
              <Show when={row().depth > 0}>
                <For each={row().guides.slice(0, -1)}>
                  {(active, d) =>
                    active && (
                      <span
                        aria-hidden="true"
                        data-slot="file-tree-guide"
                        style={{ "inset-inline-start": `${lineX(d())}px`, top: `${-gapBleed()}px` }}
                        class="pointer-events-none absolute bottom-0 w-px bg-border"
                      />
                    )
                  }
                </For>
                <span
                  aria-hidden="true"
                  data-slot="file-tree-guide"
                  style={{
                    "inset-inline-start": `${parentX()}px`,
                    top: `${-gapBleed()}px`,
                    height: row().isLast ? `calc(50% + ${gapBleed()}px - ${elbowR()}px)` : `calc(100% + ${gapBleed()}px)`,
                  }}
                  class="pointer-events-none absolute w-px bg-border"
                />
                <svg
                  aria-hidden="true"
                  data-slot="file-tree-elbow"
                  width={elbowW()}
                  height={elbowR() + 1}
                  viewBox={`0 0 ${elbowW()} ${elbowR() + 1}`}
                  fill="none"
                  style={{ "inset-inline-start": `${parentX()}px`, top: `calc(50% - ${elbowR()}px)` }}
                  class="pointer-events-none absolute text-border rtl:-scale-x-100"
                >
                  <path d={`M0.5 0 A${elbowR()} ${elbowR()} 0 0 0 ${0.5 + elbowR()} ${elbowR()} H${elbowW()}`} stroke="currentColor" />
                </svg>
              </Show>
              <Show when={isOpen() && node().children?.length}>
                <span
                  aria-hidden="true"
                  data-slot="file-tree-guide"
                  style={{ "inset-inline-start": `${lineX(row().depth)}px`, top: "calc(50% + 7px)" }}
                  class="pointer-events-none absolute bottom-0 w-px bg-border"
                />
              </Show>
              <Show when={isFolder()}>
                <span
                  aria-hidden="true"
                  data-slot="file-tree-chevron"
                  class={cn(
                    "-me-1 grid size-4 shrink-0 place-items-center text-muted-foreground transition-transform duration-quick ease-ash motion-reduce:transition-none [&_svg]:size-3.5",
                    !isOpen() && "-rotate-90 rtl:rotate-90",
                  )}
                >
                  <ChevronDownIcon />
                </span>
              </Show>
              <span
                aria-hidden="true"
                data-slot="file-tree-icon"
                class={cn(
                  "grid size-4 shrink-0 place-items-center [&_svg]:size-4",
                  !node().icon && (isFolder() ? "text-muted-foreground" : getFileKind(node().name).class),
                )}
              >
                {node().icon ?? (isFolder() ? isOpen() ? <FolderOpenIcon /> : <FolderIcon /> : <FileIcon />)}
              </span>
              <span data-slot="file-tree-label" class="min-w-0 flex-1 truncate">
                {node().name}
              </span>
              <Show when={node().meta != null}>
                <span class="shrink-0 text-ui-sm text-muted-foreground">{node().meta}</span>
              </Show>
            </div>
          );
        }}
      </For>
    </div>
  );
}
