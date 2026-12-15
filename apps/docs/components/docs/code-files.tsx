import { isServer } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal } from "solid-js";
import { CodeBlock, CodeCopyButton, codeActionButtonClass, codeCopyButtonClass, codePanelClass, codeTrayClass, openCodeBlockGlance, useCopy } from "@ashlar-ui/ui/components/code-block";
import { FileTree, type FileTreeItem } from "@ashlar-ui/ui/components/file-tree";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ashlar-ui/ui/components/menu";
import { NativeSelect } from "@ashlar-ui/ui/components/native-select";
import { CheckIcon, ChevronDownIcon, CopyIcon, FileIcon, FolderIcon, MaximizeIcon } from "@ashlar-ui/ui/icons";
import { cn } from "@ashlar-ui/ui/lib/utils";

/*
 * The studio's Code view: every file the example needs, as a tree beside the open file. The
 * example is on the page already; the component's own files and the registry items it builds on
 * (all but the theme) come from the registry JSON the first time the view opens.
 */

type CodeFile = { path: string; content: string };
type RegistryJson = { files: { path: string; target?: string; content: string }[]; registryDependencies?: string[] };

/** Where a registry file lands in a project: its target, else `components/ui/…` or `lib/…`. */
function where(f: { path: string; target?: string }): string {
  if (f.target) return f.target.replace(/^@ui\//, "components/ui/").replace(/^@(lib|hooks|components)\//, "$1/").replace(/^src\//, "");
  return f.path.startsWith("components/") ? f.path.replace(/^components\//, "components/ui/") : f.path;
}

const cache = new Map<string, Promise<CodeFile[]>>();

/** The item's files and, once each, the files of every registry item it builds on. */
function registryFiles(name: string): Promise<CodeFile[]> {
  let hit = cache.get(name);
  if (!hit) {
    hit = (async () => {
      const seen = new Set<string>(["theme"]);
      const out: CodeFile[] = [];
      const visit = async (item: string): Promise<void> => {
        if (seen.has(item)) return;
        seen.add(item);
        const json = (await (await fetch(`/r/${item}.json`)).json()) as RegistryJson;
        for (const f of json.files) out.push({ path: where(f), content: f.content });
        const deps = (json.registryDependencies ?? []).map((d) => d.replace(/^.*\/r\/(.+)\.json$/, "$1"));
        await Promise.all(deps.map(visit));
      };
      await visit(name);
      return out;
    })();
    cache.set(name, hit);
    hit.catch(() => cache.delete(name));
  }
  return hit;
}

/** Nests paths into folders, folders first, each level sorted by name. */
function toTree(paths: string[]): FileTreeItem[] {
  type Dir = { dirs: Map<string, Dir>; files: string[] };
  const root: Dir = { dirs: new Map(), files: [] };
  for (const p of paths) {
    const parts = p.split("/");
    let dir = root;
    for (const part of parts.slice(0, -1)) {
      if (!dir.dirs.has(part)) dir.dirs.set(part, { dirs: new Map(), files: [] });
      dir = dir.dirs.get(part)!;
    }
    dir.files.push(p);
  }
  const build = (dir: Dir, prefix: string): FileTreeItem[] => [
    ...[...dir.dirs.keys()].sort().map((name) => ({
      name,
      type: "folder" as const,
      value: prefix + name,
      children: build(dir.dirs.get(name)!, `${prefix}${name}/`),
    })),
    ...dir.files.sort().map((p) => ({ name: p.split("/").pop()!, type: "file" as const, value: p })),
  ];
  return build(root, "");
}

const folders = (paths: string[]) =>
  [...new Set(paths.flatMap((p) => p.split("/").slice(0, -1).map((_, i, a) => a.slice(0, i + 1).join("/"))))];

export function CodeFiles(props: {
  /** Registry item name. */
  name: string;
  /** The open example: its path in the tree and its code. */
  example: CodeFile;
  labels: { files: string };
}) {
  const [loaded, setLoaded] = createSignal<{ name: string; files: CodeFile[] }>({ name: "", files: [] }, { ownedWrite: true });
  createEffect(
    () => props.name,
    (name) => {
      if (isServer || !name) return;
      let live = true;
      registryFiles(name).then(
        (items) => {
          if (live) setLoaded({ name, files: items });
        },
        () => {},
      );
      return () => {
        live = false;
      };
    },
  );

  const extra = () => (loaded().name === props.name ? loaded().files : []);
  const files = createMemo(() => [props.example, ...extra()]);
  const paths = createMemo(() => files().map((f) => f.path));
  const treeItems = createMemo(() => toTree(paths()));
  const allFolders = createMemo(() => folders(paths()));
  const [collapsed, setCollapsed] = createSignal<ReadonlySet<string>>(new Set());
  const expandedFolders = createMemo(() => allFolders().filter((f) => !collapsed().has(f)));
  // A file chosen for one example; choosing another example opens that example again.
  const [chosen, setChosen] = createSignal<{ example: string; path: string } | null>(null);
  const open = () => {
    const c = chosen();
    return c && c.example === props.example.path ? c.path : props.example.path;
  };
  const current = () => files().find((f) => f.path === open()) ?? props.example;
  const lines = createMemo(() => current().content.trimEnd().split("\n"));

  // A long file scrolls inside a capped box instead of being cut off.
  const capped = () => lines().length > 24;
  let panel: HTMLDivElement | undefined;
  const all = () => files().map((f) => `// ${f.path}\n${f.content.trimEnd()}\n`).join("\n");

  function choose(path: string) {
    if (!files().some((f) => f.path === path)) return;
    panel?.querySelector<HTMLElement>("[data-slot=scroll-area-viewport]")?.scrollTo({ top: 0 });
    // Ensure the chosen file's parent folders are open in the tree.
    const ancestors = folders([path]);
    if (ancestors.some((a) => collapsed().has(a))) {
      const next = new Set(collapsed());
      for (const a of ancestors) next.delete(a);
      setCollapsed(next);
    }
    setChosen({ example: props.example.path, path });
  }

  const dir = () => current().path.split("/").slice(0, -1).join("/");
  const base = () => current().path.split("/").pop();

  function openGlance() {
    openCodeBlockGlance({
      title: current().path,
      code: current().content,
      language: /\.css$/.test(current().path) ? "css" : "tsx",
      lineNumbers: true,
      originEl: () => panel,
    });
  }

  return (
    <div data-slot="code-files" class={cn(codeTrayClass, "@container grid gap-1.5 @xl:grid-cols-[11.5rem_minmax(0,1fr)] @2xl:grid-cols-[12.5rem_minmax(0,1fr)]")}>
      <FileTree
        label={props.labels.files}
        size="sm"
        variant="ghost"
        class="max-h-[32rem] overflow-y-auto py-1.5 ps-1 pe-1.5 @max-xl:hidden"
        items={treeItems()}
        value={open()}
        onValueChange={(value, node) => node.type === "file" && choose(value)}
        expanded={expandedFolders()}
        onExpandedChange={(next) => {
          const openSet = new Set(next);
          setCollapsed(new Set(allFolders().filter((f) => !openSet.has(f))));
        }}
      />
      <div ref={panel} class={cn(codePanelClass, "flex min-w-0 flex-col")}>
        <div class="flex h-12 items-center gap-3 border-b border-border-subtle ps-2.5 pe-2 @xl:ps-4">
          <Show
            when={files().length > 1}
            fallback={
              <span class="flex min-w-0 flex-1 items-baseline ps-1.5 font-mono text-ui-sm @xl:ps-0">
                <span class="truncate text-muted-foreground">{dir() && `${dir()}/`}</span>
                <span class="shrink-0">{base()}</span>
              </span>
            }
          >
            <span class="flex min-w-0 flex-1 items-baseline font-mono text-ui-sm @max-xl:hidden">
              <span class="truncate text-muted-foreground">{dir() && `${dir()}/`}</span>
              <span class="shrink-0">{base()}</span>
            </span>
            <div class="min-w-0 flex-1 @xl:hidden">
              <NativeSelect
                size="sm"
                aria-label={props.labels.files}
                class="w-full font-mono"
                value={open()}
                onChange={(e) => choose(e.currentTarget.value)}
              >
                <For each={paths()}>{(p) => <option value={p}>{p}</option>}</For>
              </NativeSelect>
            </div>
          </Show>
          <span class="shrink-0 text-ui-sm text-muted-foreground tabular-nums">{lines().length} lines</span>
          <div class="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              data-slot="code-glance-trigger"
              aria-label={`Inspect ${base()} in glance`}
              onClick={openGlance}
              class={codeActionButtonClass}
            >
              <MaximizeIcon class="size-3.5" />
            </button>
            <Show
              when={files().length > 1}
              fallback={<CodeCopyButton value={() => current().content} label={`Copy ${base()}`} class={cn(codeCopyButtonClass, "shrink-0")} />}
            >
              <CopyMenu
                fileLabel={base() ?? current().path}
                fileCount={files().length}
                current={() => current().content}
                all={all}
              />
            </Show>
          </div>
        </div>
        <CodeBlock
          title={current().path}
          code={current().content}
          language={/\.css$/.test(current().path) ? "css" : "tsx"}
          showHeader={false}
          lineNumbers
          wrap
          copyable={false}
          maxHeight={capped() ? 384 : undefined}
          class="rounded-none bg-transparent dark:bg-transparent shadow-none! [&_pre]:w-full! [&_.line]:w-full [&_.line]:whitespace-pre-wrap [&_.line]:wrap-anywhere [&_.line]:ps-[calc(2rem+var(--code-gutter))] [&_.line]:before:-ms-[calc(1rem+var(--code-gutter))]"
        />
      </div>
    </div>
  );
}

/** Dropdown to copy either the open file or every file in the tree. */
function CopyMenu(props: {
  fileLabel: string;
  fileCount: number;
  current: () => string;
  all: () => string;
}) {
  const { copied, copy } = useCopy();
  return (
    <Menu align="end" modal={false}>
      <MenuTrigger
        aria-label={copied() ? "Copied" : "Copy code"}
        class="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-ui-sm text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-colors duration-quick hover:bg-fill-hover hover:text-foreground focus-key:focus-border data-expanded:bg-fill-hover data-expanded:text-foreground"
      >
        <Show when={copied()} fallback={<CopyIcon class="size-3.5" />}>
          <CheckIcon class="size-3.5 text-success-text" />
        </Show>
        <ChevronDownIcon class="size-3 opacity-70" />
      </MenuTrigger>
      <MenuContent class="min-w-48">
        <MenuItem onSelect={() => copy(props.current())}>
          <FileIcon />
          <span class="truncate">Copy {props.fileLabel}</span>
        </MenuItem>
        <MenuItem onSelect={() => copy(props.all())}>
          <FolderIcon />
          <span>Copy all ({props.fileCount} files)</span>
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
