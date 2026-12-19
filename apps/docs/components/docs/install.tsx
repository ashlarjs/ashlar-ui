import { For, Show, createSignal, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";
import { PmCommand, Step, Steps } from "quartzdocs";
import { AutoHeight } from "@ashlar-ui/ui/components/auto-height";
import { CodeBlock, CodeCopyButton, codeCopyButtonClass, useCopy } from "@ashlar-ui/ui/components/code-block";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { CheckIcon, ChevronRightIcon, CopyIcon } from "@ashlar-ui/ui/icons";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { fill, useLocalize, useT } from "@/lib/i18n";

/*
 * The Install section of a component page: the shadcn CLI in one line, or a self-contained
 * step-by-step manual guide over the whole dependency tree (npm packages, shared registry files,
 * theme CSS import, and the component's own files). File contents are fetched from `/r/<name>.json`
 * the first time Manual opens and cached across pages.
 */

const SITE = "https://ashlarui.com";

export type InstallFile = { path: string; lines: number };
export type InstallSetup = { name: string; title: string; href?: string; files: InstallFile[] };

type RegistryJson = { files?: { path: string; content?: string }[] };

const registryCache = new Map<string, Promise<string[]>>();

function fetchItemFiles(name: string): Promise<string[]> {
  let req = registryCache.get(name);
  if (!req) {
    req = fetch(`/r/${name}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<RegistryJson>;
      })
      .then((item) => (item.files ?? []).map((f) => f.content ?? ""))
      .catch((err) => {
        registryCache.delete(name);
        throw err;
      });
    registryCache.set(name, req);
  }
  return req;
}

/** A translated sentence with elements in its `{{ name }}` slots, such as inline code. */
function rich(template: string, parts: Record<string, JSX.Element>): JSX.Element[] {
  return template.split(/\{\{\s*(\w+)\s*\}\}/).map((piece, i) => (i % 2 ? parts[piece] : piece));
}

function langFor(filePath: string): string {
  const ext = filePath.split(".").pop()?.toLowerCase();
  if (ext === "css" || ext === "ts" || ext === "tsx" || ext === "json") return ext;
  return "tsx";
}

export function Install(props: {
  name: string;
  deps: string[];
  setup: InstallSetup[];
  files: InstallFile[];
  globals: string | null;
}) {
  const localize = useLocalize();
  const t = useT();
  const [mode, setMode] = createSignal<"cli" | "manual">("cli");
  const [filesByItem, setFilesByItem] = createSignal<Record<string, string[]>>({}, { ownedWrite: true });
  const [loadError, setLoadError] = createSignal(false);
  let loaded = false;

  function loadAll() {
    if (loaded) return;
    loaded = true;
    setLoadError(false);
    const names = [props.name, ...props.setup.map((s) => s.name)];
    Promise.all(names.map((n) => fetchItemFiles(n).then((list) => [n, list] as const)))
      .then((entries) => setFilesByItem(Object.fromEntries(entries)))
      .catch(() => {
        loaded = false;
        setLoadError(true);
      });
  }

  function open(next: "cli" | "manual") {
    setMode(next);
    if (next === "manual") loadAll();
  }

  const contentOf = (itemName: string, index: number) => filesByItem()[itemName]?.[index];

  const allComponentCode = () => {
    const list = filesByItem()[props.name];
    return list ? props.files.map((f, i) => `// ${f.path}\n${list[i] ?? ""}`).join("\n\n") : "";
  };

  return (
    <div data-slot="install" class="not-typeset flex flex-col gap-6">
      <SegmentedControl
        ariaLabel={t("installer.how")}
        size="sm"
        class="self-start"
        value={mode()}
        onChange={(v) => open(v as "cli" | "manual")}
        options={[
          { value: "cli", label: t("installer.cli") },
          { value: "manual", label: t("installer.manual") },
        ]}
      />
      <Show
        when={mode() === "manual"}
        fallback={<PmCommand command={`pnpm dlx shadcn@latest add ${SITE}/r/${props.name}.json`} />}
      >
        <div class="flex flex-col gap-5">
          <Show when={loadError()}>
            <div class="flex items-center justify-between gap-3 rounded-xl bg-warning-subtle px-4 py-3 text-ui">
              <span>{t("installer.loadError")}</span>
              <button
                type="button"
                onClick={loadAll}
                class="font-medium underline underline-offset-4"
              >
                {t("installer.retry")}
              </button>
            </div>
          </Show>
          <Steps>
            <Show when={props.deps.length > 0}>
              <Step id="install-deps" title={t("installer.deps")}>
                <PmCommand command={`pnpm add ${props.deps.join(" ")}`} />
              </Step>
            </Show>
            <Show when={props.setup.length > 0}>
              <Step id="install-shared" title={t("installer.shared")}>
                <p class="text-ui text-muted-foreground">
                  {rich(t("installer.sharedNote"), { src: <code>src/</code>, alias: <code>@/</code> })}
                </p>
                <div class="not-typeset flex flex-col gap-4">
                  <For each={props.setup}>
                    {(dep) => (
                      <div class="flex flex-col gap-2">
                        <div class="flex items-baseline gap-2 text-ui-sm">
                          <Show
                            when={dep.href}
                            fallback={<span class="font-medium text-foreground">{dep.title}</span>}
                          >
                            {(href) => (
                              <a
                                href={localize(href())}
                                class="font-medium text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground"
                              >
                                {dep.title}
                              </a>
                            )}
                          </Show>
                          <span class="text-muted-foreground tabular-nums">
                            {dep.files.length === 1 ? t("installer.file") : fill(t("installer.files"), { count: dep.files.length })}
                          </span>
                        </div>
                        <ul class="flex flex-col gap-2">
                          <For each={dep.files}>
                            {(file, i) => (
                              <FileRow
                                file={file}
                                code={() => contentOf(dep.name, i())}
                              />
                            )}
                          </For>
                        </ul>
                      </div>
                    )}
                  </For>
                </div>
              </Step>
            </Show>
            <Show when={props.globals}>
              {(globals) => (
                <Step id="install-theme" title={t("installer.theme")}>
                  <p class="text-ui text-muted-foreground">
                    {rich(t("installer.themeNote"), { file: <code>src/app.css</code> })}
                  </p>
                  <CodeBlock
                    class="not-typeset"
                    language="css"
                    showHeader={false}
                    code={`@import "./${globals()}";`}
                  />
                </Step>
              )}
            </Show>
            <Show when={props.files.length > 0}>
              <Step
                id="install-component"
                title={props.files.length === 1 ? t("installer.copyOne") : t("installer.copyMany")}
              >
                <div class="flex items-center justify-between gap-3">
                  <p class="text-ui text-muted-foreground">
                    {rich(t(props.files.length === 1 ? "installer.saveOne" : "installer.saveMany"), { src: <code>src/</code> })}
                  </p>
                  <Show when={props.files.length > 2}>
                    <CopyAll
                      value={allComponentCode}
                      ready={() => filesByItem()[props.name] !== undefined}
                    />
                  </Show>
                </div>
                <Show
                  when={props.files.length <= 2}
                  fallback={
                    <ul class="not-typeset flex flex-col gap-2">
                      <For each={props.files}>
                        {(file, i) => (
                          <FileRow
                            file={file}
                            defaultOpen={i() === 0}
                            code={() => contentOf(props.name, i())}
                          />
                        )}
                      </For>
                    </ul>
                  }
                >
                  <div class="not-typeset flex flex-col gap-3">
                    <For each={props.files}>
                      {(file, i) => (
                        <CodeBlock
                          title={file.path}
                          language={langFor(file.path)}
                          code={contentOf(props.name, i()) ?? "// Loading…"}
                          maxHeight={384}
                          lineNumbers
                          glance
                        />
                      )}
                    </For>
                  </div>
                </Show>
              </Step>
            </Show>
          </Steps>
        </div>
      </Show>
    </div>
  );
}

const PREVIEW_LINES = 28;

/** An expandable file row: click to inspect the highlighted source, or copy directly from the bar. */
function FileRow(props: {
  file: InstallFile;
  code: () => string | undefined;
  defaultOpen?: boolean;
}) {
  const t = useT();
  const initial = !!props.defaultOpen;
  const [expanded, setExpanded] = createSignal(initial);
  const [full, setFull] = createSignal(initial);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));

  function toggle() {
    clearTimeout(timer);
    const next = !expanded();
    if (!next) setFull(false);
    setExpanded(next);
  }

  const displayCode = () => {
    const src = props.code();
    if (!src) return "// Loading…";
    if (full()) return src;
    const lines = src.split("\n");
    return lines.length > PREVIEW_LINES ? lines.slice(0, PREVIEW_LINES).join("\n") : src;
  };

  return (
    <li class="overflow-hidden rounded-2xl bg-well">
      <div class="flex h-12 items-center gap-2 pe-2 transition-colors duration-quick hover:bg-fill-hover/50">
        <button
          type="button"
          aria-expanded={expanded() ? "true" : "false"}
          onClick={toggle}
          class="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-s-2xl ps-3.5 pe-1 text-start outline-none focus-key:focus-border"
        >
          <ChevronRightIcon
            class={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-quick ease-out motion-reduce:transition-none",
              expanded() && "rotate-90",
            )}
          />
          <span class="min-w-0 flex-1 truncate font-mono text-ui-sm text-foreground">
            {props.file.path}
          </span>
          <span class="shrink-0 text-ui-sm text-muted-foreground tabular-nums">
            {fill(t("installer.lines"), { count: props.file.lines })}
          </span>
        </button>
        <CodeCopyButton
          label={fill(t("installer.copyFile"), { path: props.file.path })}
          class={cn(codeCopyButtonClass, "shrink-0")}
          value={() => props.code() ?? ""}
        />
      </div>
      <AutoHeight
        onHeightChange={(h) => {
          if (h > 0 && expanded()) {
            clearTimeout(timer);
            timer = setTimeout(() => expanded() && setFull(true), 16);
          }
        }}
      >
        <Show when={expanded()}>
          <div class="border-t border-border [contain:layout_style]">
            <CodeBlock
              title={props.file.path}
              showHeader={false}
              copyable={false}
              glance
              language={full() ? langFor(props.file.path) : undefined}
              code={displayCode()}
              maxHeight={320}
              lineNumbers
              class="rounded-none bg-transparent shadow-none dark:bg-transparent"
            />
          </div>
        </Show>
      </AutoHeight>
    </li>
  );
}

/** A pill button that copies every file, each under a comment with its path. */
function CopyAll(props: { value: () => string; ready: () => boolean }) {
  const t = useT();
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      disabled={!props.ready()}
      onClick={() => copy(props.value())}
      class="inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-ui text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] transition-colors duration-quick hover:bg-fill-hover hover:text-foreground disabled:opacity-50"
    >
      <Show when={copied()} fallback={<CopyIcon class="size-4" />}>
        <CheckIcon class="size-4" />
      </Show>
      {copied() ? t("copied") : t("installer.copyAll")}
    </button>
  );
}
