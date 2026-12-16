import { For, Show, createSignal } from "solid-js";
import { PmCommand } from "quartzdocs";
import { CodeCopyButton, codeCopyButtonClass, useCopy } from "@ashlar-ui/ui/components/code-block";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { CheckIcon, CopyIcon } from "@ashlar-ui/ui/icons";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { useLocalize } from "@/lib/i18n";

/*
 * The Install section of a component page: the shadcn CLI in one line, or by hand (the
 * registry items it builds on, the npm packages, then each file at its path). File contents
 * come from the page's registry JSON, fetched the first time Manual opens.
 */

const SITE = "https://ashlarui.com";

export type InstallFile = { path: string; lines: number };

type RegistryJson = { files: { path: string; content: string }[] };

const UTIL_NEEDS = new Set([
  "theme", "utils", "icons", "motion", "presence", "control-size", "focus-modality", "glide", "nav-menu", "drawer-motion",
]);

export function Install(props: { name: string; deps: string[]; needs: string[]; files: InstallFile[] }) {
  const localize = useLocalize();
  const [mode, setMode] = createSignal<"cli" | "manual">("cli");
  const [contents, setContents] = createSignal<string[] | null>(null, { ownedWrite: true });
  let loading = false;

  function open(next: "cli" | "manual") {
    setMode(next);
    if (next !== "manual" || loading) return;
    loading = true;
    fetch(`/r/${props.name}.json`)
      .then((r) => r.json() as Promise<RegistryJson>)
      .then((item) => setContents(props.files.map((_, i) => item.files[i]?.content ?? "")))
      .catch(() => (loading = false));
  }

  const all = () => {
    const c = contents();
    return c ? props.files.map((f, i) => `// ${f.path}\n${c[i]}`).join("\n\n") : "";
  };

  return (
    <div data-slot="install" class="not-typeset flex flex-col gap-5">
      <SegmentedControl
        ariaLabel="How to install"
        size="sm"
        class="self-start"
        value={mode()}
        onChange={(v) => open(v as "cli" | "manual")}
        options={[
          { value: "cli", label: "CLI" },
          { value: "manual", label: "Manual" },
        ]}
      />
      <Show
        when={mode() === "manual"}
        fallback={<PmCommand command={`pnpm dlx shadcn@latest add ${SITE}/r/${props.name}.json`} />}
      >
        <div class="flex flex-col gap-7">
          <Show when={props.needs.length}>
            <p class="rounded-2xl bg-secondary/70 px-5 py-4 text-ui text-muted-foreground dark:bg-card">
              Builds on{" "}
              <For each={props.needs}>
                {(dep, i) => (
                  <>
                    <Show when={i() > 0}>{i() === props.needs.length - 1 ? " and " : ", "}</Show>
                    <Show
                      when={!UTIL_NEEDS.has(dep)}
                      fallback={<span class="font-medium text-foreground">{dep}</span>}
                    >
                      <a
                        href={localize(`/docs/${dep}`)}
                        class="font-medium text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground"
                      >
                        {dep}
                      </a>
                    </Show>
                  </>
                )}
              </For>{" "}
              from the registry. Add them first, with the CLI or by hand the same way; each is set up once per project.
            </p>
          </Show>
          <Show when={props.deps.length}>
            <section class="flex flex-col gap-3">
              <h3 class="text-ui-lg font-medium">Install dependencies</h3>
              <PmCommand command={`pnpm add ${props.deps.join(" ")}`} />
            </section>
          </Show>
          <section class="flex flex-col gap-3">
            <div class="flex items-center justify-between gap-3">
              <h3 class="text-ui-lg font-medium">
                Add {props.files.length} {props.files.length === 1 ? "file" : "files"}
              </h3>
              <Show when={props.files.length > 1}>
                <CopyAll value={all} ready={() => contents() !== null} />
              </Show>
            </div>
            <p class="text-ui text-muted-foreground">
              Put each file at the same path in your project. The Code tab above shows them in full.
            </p>
            <ul class="flex flex-col gap-2">
              <For each={props.files}>
                {(file, i) => (
                  <li class="flex h-13 items-center gap-3 rounded-full ps-5 pe-2 shadow-[inset_0_0_0_1px_var(--border)]">
                    <span class="min-w-0 flex-1 truncate font-mono text-ui-sm">{file.path}</span>
                    <span class="shrink-0 text-ui-sm text-muted-foreground tabular-nums">
                      {file.lines} lines
                    </span>
                    <CodeCopyButton
                      label={`Copy ${file.path}`}
                      class={cn(codeCopyButtonClass, "shrink-0")}
                      value={() => contents()?.[i()] ?? ""}
                    />
                  </li>
                )}
              </For>
            </ul>
          </section>
        </div>
      </Show>
    </div>
  );
}

/** A pill button that copies every file, each under a comment with its path. */
function CopyAll(props: { value: () => string; ready: () => boolean }) {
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
      {copied() ? "Copied" : "Copy all"}
    </button>
  );
}
