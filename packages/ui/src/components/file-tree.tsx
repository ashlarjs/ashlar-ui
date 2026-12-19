import type { JSX } from "@solidjs/web";
import { children as resolveChildren, createMemo, omit } from "solid-js";
import { FileIcon, FolderIcon, FolderOpenIcon } from "../icons";
import { useLabels } from "./locale-provider";
import { TreeView, treeViewVariants, type TreeNode } from "./tree-view";

/*
 * Files and folders, built on <TreeView> like an editor's explorer.
 *
 *   <FileTree defaultExpanded={["src"]}>
 *     <FileTreeFolder name="src">
 *       <FileTreeFile name="index.ts" />
 *     </FileTreeFolder>
 *     <FileTreeFile name="package.json" />
 *   </FileTree>
 *
 * <FileTreeFolder> and <FileTreeFile> describe nodes; <FileTree> maps them (or `items`) into
 * <TreeView> with automatic path values, folder/file icons, file-type colour tints and `onOpenFile`.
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

function indexNodes(nodes: FileTreeNode[], map = new Map<string, FileTreeNode>()): Map<string, FileTreeNode> {
  for (const n of nodes) {
    map.set(n.value, n);
    if (n.children) indexNodes(n.children, map);
  }
  return map;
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

function toTreeNodes(nodes: FileTreeNode[]): TreeNode[] {
  return nodes.map((node) => {
    const isFolder = node.type === "folder";
    return {
      id: node.value,
      label: node.name,
      icon: node.icon ?? (isFolder ? <FolderIcon /> : <FileIcon />),
      openIcon: node.icon ? undefined : isFolder ? <FolderOpenIcon /> : undefined,
      iconClass: node.icon ? undefined : isFolder ? "text-muted-foreground" : getFileKind(node.name).class,
      meta: node.meta,
      disabled: node.disabled,
      class: node.class,
      dataType: node.type,
      children: isFolder ? toTreeNodes(node.children ?? []) : undefined,
    };
  });
}

/** Shared surface/size variants, delegated to TreeView. */
export const fileTreeVariants = treeViewVariants;

export type FileTreeProps = Omit<JSX.HTMLAttributes<HTMLUListElement>, "children" | "onChange" | "onSelect"> & {
  children?: JSX.Element;
  /** Data alternative to declarative children. */
  items?: FileTreeItem[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string, node: FileTreeNode) => void;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  /** Called when a file (not a folder) is activated with Enter, Space or a click. */
  onOpenFile?: (node: FileTreeNode) => void;
  /** Thin vertical lines that show each level. Default true. */
  guides?: boolean;
  /** Indent per level, px (18, or 14 at `size="sm"`). */
  indent?: number;
  variant?: "default" | "ghost" | "card";
  /** Row size: `default` 32px rows, `sm` 28px editor-density rows. */
  size?: "default" | "sm";
  /** Accessible name. Defaults to the locale's "Files". */
  label?: string;
};

export function FileTree(props: FileTreeProps) {
  const labels = useLabels("fileTree");
  const rest = omit(
    props,
    "children", "items", "value", "defaultValue", "onValueChange", "expanded", "defaultExpanded", "onExpandedChange",
    "onOpenFile", "guides", "indent", "variant", "size", "label", "class", "aria-label",
  );
  const kids = resolveChildren(() => props.children);
  const nodes = createMemo(() => resolveNodes(props.items ?? readNodes(kids.toArray())));
  const byValue = createMemo(() => indexNodes(nodes()));
  const treeItems = createMemo(() => toTreeNodes(nodes()));

  return (
    <TreeView
      data-slot="file-tree"
      items={treeItems()}
      selected={props.value}
      defaultSelected={props.defaultValue}
      onSelect={(id) => {
        const node = byValue().get(id);
        if (!node) return;
        props.onValueChange?.(id, node);
        if (node.type === "file") props.onOpenFile?.(node);
      }}
      expanded={props.expanded}
      defaultExpanded={props.defaultExpanded}
      onExpandedChange={props.onExpandedChange}
      guides={props.guides}
      emptyText={null}
      indent={props.indent}
      variant={props.variant}
      size={props.size}
      aria-label={props["aria-label"] ?? props.label ?? labels().files}
      class={props.class}
      {...rest}
    />
  );
}
