import type { JSX } from "@solidjs/web";
import { For, Show, createSignal, omit } from "solid-js";
import { FileIcon, FileTextIcon, ImageIcon, UploadIcon, XIcon } from "../icons";
import { rowExitMotion } from "../lib/motion";
import { removeWithExit } from "../lib/presence";
import { cn } from "../lib/utils";
import { useFieldControl } from "./field";
import { useLabels } from "./locale-provider";

/*
 * A drop zone with a file list. Drop files or click (or press Enter or Space) to browse. Files
 * that break `accept`, `maxSize` or `maxFiles` are turned away with a reason, through `onReject`
 * and in a line under the zone. It only collects files: uploading them is the application's job,
 * and `progress` lets it show how far each one has got.
 */
export type FileRejection = { file: File; reason: "type" | "size" | "count"; message: string };

export type FileUploadProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> & {
  value?: File[];
  defaultValue?: File[];
  onChange?: (files: File[]) => void;
  onReject?: (rejections: FileRejection[]) => void;
  /** Same as the input's accept, e.g. "image/*,.pdf". */
  accept?: string;
  /** Default true. */
  multiple?: boolean;
  /** Bytes. */
  maxSize?: number;
  maxFiles?: number;
  disabled?: boolean;
  name?: string;
  /** The zone's main line. Default "Drop files here or browse". */
  title?: JSX.Element;
  /** The zone's second line, e.g. "PNG or PDF, up to 10 MB". */
  hint?: JSX.Element;
  /** Per-file progress 0–100, keyed by file name, while the application uploads. */
  progress?: Record<string, number>;
  /** Shrinks the zone to one line. */
  compact?: boolean;
  /** Hides the built-in list, to render your own from `value`. */
  hideList?: boolean;
};

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  const units = ["KB", "MB", "GB"];
  let v = n / 1024;
  let u = 0;
  while (v >= 1024 && u < units.length - 1) {
    v /= 1024;
    u++;
  }
  return `${v < 10 ? v.toFixed(1) : Math.round(v)} ${units[u]}`;
}

function matches(file: File, accept?: string) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept.split(",").some((raw) => {
    const a = raw.trim().toLowerCase();
    if (!a) return false;
    if (a.startsWith(".")) return name.endsWith(a);
    if (a.endsWith("/*")) return type.startsWith(a.slice(0, -1));
    return type === a;
  });
}

function iconFor(file: File) {
  if (file.type.startsWith("image/")) return <ImageIcon />;
  if (file.type.startsWith("text/") || /\.(md|txt|csv|json|pdf)$/i.test(file.name)) return <FileTextIcon />;
  return <FileIcon />;
}

export function FileUpload(props: FileUploadProps) {
  const labels = useLabels("fileUpload");
  const field = useFieldControl();
  const [own, setOwn] = createSignal<File[]>(props.defaultValue ?? []);
  const [dragging, setDragging] = createSignal(false);
  const [error, setError] = createSignal("");
  const files = () => props.value ?? own();
  const multiple = () => props.multiple ?? true;
  const rest = omit(props, "class", "value", "defaultValue", "onChange", "onReject", "accept", "multiple", "maxSize", "maxFiles", "disabled", "name", "title", "hint", "progress", "compact", "hideList");
  let input!: HTMLInputElement;
  let depth = 0;

  const commit = (next: File[]) => {
    setOwn(next);
    props.onChange?.(next);
  };
  const add = (incoming: File[]) => {
    const rejected: FileRejection[] = [];
    const kept: File[] = [];
    const base = multiple() ? files() : [];
    for (const f of incoming) {
      if (!matches(f, props.accept)) rejected.push({ file: f, reason: "type", message: `${f.name} isn't an accepted type.` });
      else if (props.maxSize !== undefined && f.size > props.maxSize) rejected.push({ file: f, reason: "size", message: `${f.name} is over ${formatBytes(props.maxSize)}.` });
      else if (props.maxFiles !== undefined && base.length + kept.length >= props.maxFiles) rejected.push({ file: f, reason: "count", message: `Only ${props.maxFiles} file${props.maxFiles === 1 ? "" : "s"} allowed.` });
      else kept.push(f);
      if (!multiple() && kept.length) break;
    }
    setError(rejected.map((r) => r.message).join(" "));
    if (rejected.length) props.onReject?.(rejected);
    if (kept.length) commit(multiple() ? [...base, ...kept] : kept.slice(0, 1));
  };
  const browse = () => {
    if (!props.disabled) input.click();
  };

  return (
    <div data-slot="file-upload" class={cn("flex w-full flex-col gap-2", props.class)} {...rest}>
      <div
        role="button"
        tabindex={props.disabled ? -1 : 0}
        aria-disabled={props.disabled ? "true" : undefined}
        aria-describedby={field["aria-describedby"]}
        data-dragging={dragging() ? "" : undefined}
        class={cn(
          "flex cursor-pointer items-center rounded-xl border border-dashed border-border bg-background text-center outline-none transition-colors duration-instant hover:border-foreground/24 hover:bg-secondary/50 focus-key:border-focus data-dragging:border-foreground/40 data-dragging:bg-secondary aria-disabled:pointer-events-none aria-disabled:opacity-64",
          props.compact ? "gap-3 px-3 py-2.5 text-start" : "flex-col justify-center gap-2 px-6 py-8",
        )}
        onClick={browse}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            browse();
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          depth++;
          setDragging(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={() => {
          depth = Math.max(0, depth - 1);
          if (!depth) setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          depth = 0;
          setDragging(false);
          if (!props.disabled) add([...(e.dataTransfer?.files ?? [])]);
        }}
      >
        <span class={cn("grid shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground shadow-raised [&_svg]:size-4", props.compact ? "size-8" : "size-9")}>
          <UploadIcon />
        </span>
        <span class="flex min-w-0 flex-col gap-0.5">
          <span class="text-ui font-medium">{props.title ?? <>Drop files here or <span class="underline underline-offset-2">browse</span></>}</span>
          <Show when={props.hint}>
            <span class="text-ui-sm text-muted-foreground">{props.hint}</span>
          </Show>
        </span>
      </div>
      <input
        ref={input}
        id={field.id}
        type="file"
        class="sr-only"
        tabindex={-1}
        aria-hidden="true"
        name={props.name}
        accept={props.accept}
        multiple={multiple()}
        disabled={props.disabled}
        onChange={(e) => {
          add([...(e.currentTarget.files ?? [])]);
          e.currentTarget.value = "";
        }}
      />
      <Show when={error()}>
        <p role="alert" class="text-ui-sm text-destructive-text">{error()}</p>
      </Show>
      <Show when={!props.hideList && files().length}>
        <ul data-slot="file-upload-list" class="flex flex-col divide-y divide-border-subtle rounded-xl bg-card shadow-raised">
          <For each={files()}>
            {(f, i) => {
              const pct = () => props.progress?.[f.name];
              return (
                <li class={cn("flex items-center gap-3 px-3 py-2", rowExitMotion)}>
                  <span class="grid size-7 shrink-0 place-items-center rounded-md bg-secondary text-muted-foreground [&_svg]:size-3.5">{iconFor(f)}</span>
                  <span class="flex min-w-0 flex-1 flex-col gap-1">
                    <span class="flex justify-between gap-2 text-ui-sm">
                      <span class="truncate font-medium">{f.name}</span>
                      <span class="shrink-0 text-muted-foreground tabular-nums">{pct() !== undefined && pct()! < 100 ? `${Math.round(pct()!)}%` : formatBytes(f.size)}</span>
                    </span>
                    <Show when={pct() !== undefined && pct()! < 100}>
                      <span class="h-1 overflow-hidden rounded-full bg-foreground/8">
                        <span class="block h-full rounded-full bg-primary transition-[width] duration-calm ease-ash" style={{ width: `${pct()}%` }} />
                      </span>
                    </Show>
                  </span>
                  <button
                    type="button"
                    aria-label={labels().remove(f.name)}
                    class="grid size-6 shrink-0 cursor-pointer place-items-center rounded-control-sm text-muted-foreground hover:bg-secondary hover:text-foreground [&_svg]:size-3.5"
                    onClick={(e) => void removeWithExit(e.currentTarget.closest("li"), () => commit(files().filter((x) => x !== f)))}
                  >
                    <XIcon />
                  </button>
                </li>
              );
            }}
          </For>
        </ul>
      </Show>
    </div>
  );
}
