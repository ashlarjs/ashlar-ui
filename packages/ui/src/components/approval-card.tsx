import { cn } from "../lib/utils";
import { Button } from "./button";
import { createSignal, createMemo, Show, For, untrack, onSettled } from "solid-js";
import type { JSX } from "@solidjs/web";

export type ApprovalRisk = "low" | "medium" | "high";
export type ApprovalStatus = "pending" | "approved" | "denied" | "timed-out";

export interface ApprovalPreviewField {
  label: string;
  value: string;
  mono?: boolean;
}

export interface ApprovalCardLabels {
  approve: string;
  deny: string;
  approveShortcut: string;
  denyShortcut: string;
  risk: Record<ApprovalRisk, string>;
  status: Record<Exclude<ApprovalStatus, "pending">, string>;
  paused: string;
  pause: string;
  resume: string;
  secondsSuffix: string;
  showCode: string;
  hideCode: string;
  undo?: string;
}

export interface ApprovalCardProps {
  id: string;
  agent: string;
  action: string;
  summary?: string;
  risk: ApprovalRisk;
  status: ApprovalStatus;
  preview: ApprovalPreviewField[];
  codePreview?: string;
  timeoutSeconds?: number;
  timeoutOutcome?: "approved" | "denied" | "timed-out";
  resolvedAt?: string;
  approveKey?: string;
  denyKey?: string;
  globalShortcuts?: boolean;
  labels: ApprovalCardLabels;
  onApprove: (id: string) => void;
  onDeny: (id: string) => void;
  onTimeout?: (id: string) => void;
  onUndo?: (id: string) => void;
  class?: string;
}

export function ApprovalCard(props: ApprovalCardProps): JSX.Element {
  const [remainingMs, setRemainingMs] = createSignal(
    untrack(() => (props.timeoutSeconds ?? 0) * 1000),
  );
  const [manualPaused, setManualPaused] = createSignal(false);
  const [hoverPaused, setHoverPaused] = createSignal(false);
  const [focusPaused, setFocusPaused] = createSignal(false);
  const [codeOpen, setCodeOpen] = createSignal(false);

  const isPending = createMemo(() => props.status === "pending");
  const resolved = createMemo(() => (props.status === "pending" ? undefined : props.status));
  const totalMs = createMemo(() => Math.max(0, (props.timeoutSeconds ?? 0) * 1000));
  const hasTimer = createMemo(() => totalMs() > 0);
  const isPaused = createMemo(() => manualPaused() || hoverPaused() || focusPaused());
  const remainingSec = createMemo(() => Math.ceil(remainingMs() / 1000));
  const progressPct = createMemo(() =>
    totalMs() > 0 ? Math.max(0, Math.min(100, (remainingMs() / totalMs()) * 100)) : 0,
  );
  const riskTone = createMemo(() =>
    props.risk === "high"
      ? "text-destructive-text"
      : props.risk === "low"
        ? "text-success-text"
        : "text-foreground",
  );
  const statusTone = createMemo(() =>
    props.status === "approved"
      ? "text-foreground"
      : props.status === "denied"
        ? "text-destructive-text"
        : "text-muted-foreground",
  );
  const statusGlyph = createMemo(() =>
    props.status === "approved" ? "✓" : props.status === "denied" ? "✕" : "◷",
  );

  let prevResetKey = untrack(() => `${props.id}:${props.status}:${props.timeoutSeconds ?? 0}`);
  onSettled(() => {
    const nextKey = `${props.id}:${props.status}:${props.timeoutSeconds ?? 0}`;
    if (props.status === "pending" && nextKey !== prevResetKey) {
      setRemainingMs((props.timeoutSeconds ?? 0) * 1000);
      setManualPaused(false);
    }
    prevResetKey = nextKey;
  });

  onSettled(() => {
    if (!isPending() || !hasTimer() || isPaused()) return;
    const timer = setInterval(() => {
      let expired = false;
      setRemainingMs((prev) => {
        const next = Math.max(0, prev - 100);
        if (next === 0 && prev > 0) expired = true;
        return next;
      });
      if (expired) {
        clearInterval(timer);
        if (props.onTimeout) props.onTimeout(props.id);
        else if (props.timeoutOutcome === "approved") props.onApprove(props.id);
        else props.onDeny(props.id);
      }
    }, 100);
    return () => clearInterval(timer);
  });

  const handleShortcut = (e: KeyboardEvent) => {
    if (!isPending() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
      return;
    const key = e.key.toLowerCase();
    if (key === (props.approveKey ?? "a").toLowerCase()) {
      e.preventDefault();
      props.onApprove(props.id);
    } else if (key === (props.denyKey ?? "d").toLowerCase()) {
      e.preventDefault();
      props.onDeny(props.id);
    } else if (key === " " && hasTimer() && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      setManualPaused((p) => !p);
    }
  };

  onSettled(() => {
    if (!props.globalShortcuts || !isPending()) return;
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  });

  return (
    <section
      data-slot="approval-card"
      data-visualization=""
      tabindex={0}
      aria-label={props.action}
      onKeyDown={handleShortcut}
      onPointerEnter={() => setHoverPaused(true)}
      onPointerLeave={() => setHoverPaused(false)}
      onFocusIn={() => setFocusPaused(true)}
      onFocusOut={(e) => {
        if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget))
          setFocusPaused(false);
      }}
      class={cn(
        "rounded-lg border border-border bg-card text-foreground transition-all duration-200 motion-reduce:transition-none focus:outline-none focus-key:underline",
        props.class,
      )}
    >
      <div
        class={`flex items-center justify-between gap-2 px-3 transition-all duration-200 motion-reduce:transition-none ${isPending() ? "pt-3 pb-2" : "py-2"}`}
      >
        <div class="flex min-w-0 items-center gap-2">
          <Show
            when={resolved()}
            fallback={
              <span
                class={`inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-muted px-2 py-0.5 text-ui-sm font-medium ${riskTone()}`}
              >
                <span aria-hidden="true">●</span>
                {props.labels.risk[props.risk]}
              </span>
            }
          >
            {(st) => (
              <span
                class={`inline-flex shrink-0 items-center gap-1 rounded-lg bg-muted px-2 py-0.5 text-ui-sm font-medium ${statusTone()}`}
              >
                <span aria-hidden="true">{statusGlyph()}</span>
                {props.labels.status[st()]}
              </span>
            )}
          </Show>
          <span class="truncate text-ui font-medium text-foreground">{props.action}</span>
          <span class="hidden shrink-0 text-ui-sm text-muted-foreground sm:inline">
            {props.agent}
          </span>
        </div>
        <div class="flex shrink-0 items-center gap-2">
          <Show when={isPending() && hasTimer()}>
            <Button
              size="sm"
              variant="outline"
              type="button"
              aria-pressed={manualPaused() ? "true" : "false"}
              aria-label={isPaused() ? props.labels.resume : props.labels.pause}
              onClick={() => setManualPaused((p) => !p)}
              class="tabular-nums"
            >
              <span aria-hidden="true">{isPaused() ? "❚❚" : "◷"}</span>
              <span>
                {remainingSec()}
                {props.labels.secondsSuffix}
              </span>
              <Show when={isPaused()}>
                <span class="text-foreground">{props.labels.paused}</span>
              </Show>
            </Button>
          </Show>
          <Show when={!isPending() && props.resolvedAt}>
            <span class="text-ui-sm tabular-nums text-muted-foreground">{props.resolvedAt}</span>
          </Show>
          <Show when={!isPending() && props.onUndo && props.labels.undo}>
            <Button
              size="sm"
              variant="ghost"
              type="button"
              onClick={() => props.onUndo?.(props.id)}
            >
              {props.labels.undo}
            </Button>
          </Show>
        </div>
      </div>

      <div
        aria-hidden={isPending() ? "false" : "true"}
        class={`grid transition-[grid-template-rows,opacity] duration-200 motion-reduce:transition-none ${isPending() ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"}`}
      >
        <div class="overflow-hidden">
          <div class="space-y-2.5 px-3 pb-3">
            <Show when={props.summary}>
              <p class="text-ui-sm text-muted-foreground">{props.summary}</p>
            </Show>
            <div class="rounded-lg border border-border bg-muted px-3 py-2 space-y-1.5">
              <For each={props.preview}>
                {(field, _index) => (
                  <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-ui-sm">
                    <span class="text-muted-foreground">{field.label}</span>
                    <span
                      class={`min-w-0 break-all text-foreground ${field.mono ? "font-mono" : "font-medium"}`}
                    >
                      {field.value}
                    </span>
                  </div>
                )}
              </For>
              <Show when={props.codePreview}>
                <div class="pt-1 border-t border-border">
                  <Button
                    size="sm"
                    variant="ghost"
                    type="button"
                    aria-expanded={codeOpen() ? "true" : "false"}
                    onClick={() => setCodeOpen((o) => !o)}
                  >
                    {codeOpen() ? props.labels.hideCode : props.labels.showCode}
                  </Button>
                  <Show when={codeOpen()}>
                    <pre class="mt-1.5 overflow-x-auto whitespace-pre-wrap break-words font-mono text-ui-sm text-foreground">
                      {props.codePreview}
                    </pre>
                  </Show>
                </div>
              </Show>
            </div>
            <Show when={hasTimer()}>
              <div
                class="h-1 w-full overflow-hidden rounded-lg bg-muted"
                role="progressbar"
                aria-label={props.action}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progressPct())}
              >
                <div
                  class={`h-full transition-[width] duration-100 motion-reduce:transition-none ${isPaused() ? "bg-muted-foreground opacity-50" : "bg-primary"}`}
                  style={{ width: `${progressPct()}%` }}
                />
              </div>
            </Show>
            <div class="flex items-center justify-end gap-2 pt-0.5">
              <Button
                size="sm"
                variant="outline"
                type="button"
                onClick={() => props.onDeny(props.id)}
                class="text-destructive-text"
              >
                <span>{props.labels.deny}</span>
                <kbd class="rounded border border-border bg-muted px-1 text-ui-sm font-mono text-muted-foreground">
                  {props.labels.denyShortcut}
                </kbd>
              </Button>
              <Button
                size="sm"
                variant="default"
                type="button"
                onClick={() => props.onApprove(props.id)}
              >
                <span>{props.labels.approve}</span>
                <kbd class="rounded bg-card/20 px-1 text-ui-sm font-mono text-primary-foreground">
                  {props.labels.approveShortcut}
                </kbd>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
