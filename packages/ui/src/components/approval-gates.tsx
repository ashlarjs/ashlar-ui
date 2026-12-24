import { cn } from "../lib/utils";
import { Button } from "./button";
import { Input } from "./input";
import { Textarea } from "./textarea";
import { createSignal, createMemo, createEffect, Show, For } from "solid-js";
import type { JSX } from "@solidjs/web";

export type GateRisk = "low" | "medium" | "high";
export type GateStatus = "pending" | "approved" | "rejected" | "changed";

export interface GateDiffLine {
  type: "context" | "add" | "remove";
  text: string;
  oldLine?: number;
  newLine?: number;
}

export interface GateArg {
  key: string;
  value: string;
  editable?: boolean;
}

export interface ApprovalGateItem {
  id: string;
  tool: string;
  title: string;
  reason?: string;
  risk: GateRisk;
  status: GateStatus;
  kind: "diff" | "args";
  filePath?: string;
  diff?: GateDiffLine[];
  args?: GateArg[];
}

export interface GateChangePayload {
  args?: Record<string, string>;
  diffText?: string;
}

export interface ApprovalGatesLabels {
  queueCount: (pending: number, total: number) => string;
  nextUp: string;
  approve: string;
  reject: string;
  change: string;
  applyChange: string;
  cancelChange: string;
  editLabel: string;
  allDecided: string;
  risk: Record<GateRisk, string>;
  status: Record<Exclude<GateStatus, "pending">, string>;
}

export interface ApprovalGatesProps {
  runLabel: string;
  items: ApprovalGateItem[];
  labels: ApprovalGatesLabels;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onChange: (id: string, payload: GateChangePayload) => void;
  class?: string;
}

export function ApprovalGates(props: ApprovalGatesProps): JSX.Element {
  const [editingId, setEditingId] = createSignal<string | null>(null);
  const [draftArgs, setDraftArgs] = createSignal<Record<string, string>>({});
  const [draftDiff, setDraftDiff] = createSignal("");

  const pending = createMemo(() => props.items.filter((it) => it.status === "pending"));
  const stack = createMemo(() => pending().slice(0, 3));
  const resolvedItems = createMemo(() => props.items.filter((it) => it.status !== "pending"));
  const counts = createMemo(() => {
    let approved = 0,
      changed = 0,
      rejected = 0;
    for (const it of props.items) {
      if (it.status === "approved") approved++;
      else if (it.status === "changed") changed++;
      else if (it.status === "rejected") rejected++;
    }
    return { approved, changed, rejected };
  });

  // An edit belongs to the request on top; it ends when that request is decided elsewhere.
  createEffect(
    () => pending()[0]?.id,
    () => {
      setEditingId(null);
    },
  );

  const startEdit = (item: ApprovalGateItem) => {
    if (item.kind === "args") {
      const next: Record<string, string> = {};
      for (const a of item.args ?? []) next[a.key] = a.value;
      setDraftArgs(next);
    } else {
      setDraftDiff(
        (item.diff ?? [])
          .filter((l) => l.type !== "remove")
          .map((l) => l.text)
          .join("\n"),
      );
    }
    setEditingId(item.id);
  };

  const commitEdit = (item: ApprovalGateItem) => {
    props.onChange(
      item.id,
      item.kind === "args" ? { args: draftArgs() } : { diffText: draftDiff() },
    );
    setEditingId(null);
  };

  const riskTone = (r: GateRisk) =>
    r === "high" ? "text-destructive-text" : r === "low" ? "text-success-text" : "text-foreground";
  const statusTone = (s: Exclude<GateStatus, "pending">) =>
    s === "approved"
      ? "text-success-text"
      : s === "rejected"
        ? "text-destructive-text"
        : "text-foreground";
  const diffStats = (lines: GateDiffLine[]) => {
    let add = 0,
      del = 0;
    for (const l of lines) {
      if (l.type === "add") add++;
      else if (l.type === "remove") del++;
    }
    return { add, del };
  };

  return (
    <section
      data-slot="approval-gates"
      data-visualization=""
      aria-label={props.runLabel}
      class={cn("space-y-2.5 text-foreground", props.class)}
    >
      <header class="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div class="flex items-center gap-2">
          <span class="text-ui font-medium text-foreground">{props.runLabel}</span>
          <span class="rounded-lg bg-muted px-2 py-0.5 text-ui-sm tabular-nums text-muted-foreground">
            {props.labels.queueCount(pending().length, props.items.length)}
          </span>
        </div>
        <div class="flex items-center gap-1" aria-hidden="true">
          <For each={props.items}>
            {(item, _index) => (
              <span
                class={`h-1.5 w-4 rounded-lg transition-colors duration-200 ${item.status === "pending" ? (item.id === pending()[0]?.id ? "bg-primary" : "bg-muted") : item.status === "rejected" ? "bg-destructive-text" : "bg-success-text"}`}
              />
            )}
          </For>
        </div>
      </header>

      <Show
        when={stack().length > 0}
        fallback={
          <div class="rounded-lg border border-border bg-card p-3 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-ui font-medium text-foreground">✓ {props.labels.allDecided}</span>
              <div class="flex items-center gap-3 text-ui-sm tabular-nums">
                <span class="text-success-text">
                  {counts().approved} {props.labels.status.approved}
                </span>
                <span class="text-foreground">
                  {counts().changed} {props.labels.status.changed}
                </span>
                <span class="text-destructive-text">
                  {counts().rejected} {props.labels.status.rejected}
                </span>
              </div>
            </div>
            <div class="divide-y divide-border rounded-lg border border-border bg-muted">
              <For each={resolvedItems()}>
                {(item, _index) => {
                  const st = item.status === "pending" ? "approved" : item.status;
                  return (
                    <div class="flex items-center justify-between gap-2 px-3 py-1.5 text-ui-sm">
                      <span class="truncate text-foreground">
                        <span class="font-mono text-muted-foreground">{item.tool}</span> ·{" "}
                        {item.title}
                      </span>
                      <span class={`shrink-0 font-medium ${statusTone(st)}`}>
                        {props.labels.status[st]}
                      </span>
                    </div>
                  );
                }}
              </For>
            </div>
          </div>
        }
      >
        <div
          class={`relative ${stack().length === 3 ? "pb-5" : stack().length === 2 ? "pb-2.5" : ""}`}
        >
          <For each={stack()}>
            {(item, index) => {
              const isTop = () => index() === 0;
              const isEditing = () => editingId() === item.id;
              const layerClass = () =>
                index() === 0
                  ? "relative z-30 translate-y-0 scale-100 opacity-100"
                  : index() === 1
                    ? "pointer-events-none absolute inset-x-0 bottom-2.5 z-20 translate-y-2.5 scale-[0.97] opacity-80 select-none"
                    : "pointer-events-none absolute inset-x-0 bottom-0 z-10 translate-y-5 scale-[0.94] opacity-55 select-none";
              return (
                <article
                  aria-hidden={isTop() ? "false" : "true"}
                  inert={!isTop()}
                  class={`rounded-lg border border-border bg-card p-3 space-y-2.5 transition-all duration-200 motion-reduce:transition-none ${layerClass()}`}
                >
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex min-w-0 items-center gap-2">
                      <span
                        class={`shrink-0 rounded-lg border border-border bg-muted px-2 py-0.5 text-ui-sm font-medium ${riskTone(item.risk)}`}
                      >
                        {props.labels.risk[item.risk]}
                      </span>
                      <span class="shrink-0 font-mono text-ui-sm text-muted-foreground">
                        {item.tool}
                      </span>
                      <span class="truncate text-ui font-medium text-foreground">{item.title}</span>
                    </div>
                  </div>
                  <Show when={item.reason}>
                    <p class="text-ui-sm text-muted-foreground">{item.reason}</p>
                  </Show>

                  <Show when={item.kind === "diff" && !isEditing()}>
                    <div
                      role="region"
                      aria-label={item.filePath ?? item.title}
                      tabindex={0}
                      class="overflow-x-auto rounded-lg border border-border bg-muted font-mono text-ui-sm outline-none focus-key:border-focus"
                    >
                      <Show when={item.filePath}>
                        <div class="flex items-center justify-between border-b border-border px-2.5 py-1 text-ui-sm">
                          <span class="truncate text-foreground">{item.filePath}</span>
                          <span class="shrink-0 tabular-nums">
                            <span class="text-success-text">+{diffStats(item.diff ?? []).add}</span>{" "}
                            <span class="text-destructive-text">
                              -{diffStats(item.diff ?? []).del}
                            </span>
                          </span>
                        </div>
                      </Show>
                      <div class="py-1">
                        <For each={item.diff ?? []}>
                          {(line, _li) => (
                            <div
                              class={`flex gap-2 px-2.5 py-0.5 whitespace-pre ${line.type === "add" ? "text-success-text" : line.type === "remove" ? "text-destructive-text" : "text-muted-foreground"}`}
                            >
                              <span class="w-6 shrink-0 text-right tabular-nums">
                                {line.oldLine ?? ""}
                              </span>
                              <span class="w-6 shrink-0 text-right tabular-nums">
                                {line.newLine ?? ""}
                              </span>
                              <span class="w-3 shrink-0 select-none">
                                {line.type === "add" ? "+" : line.type === "remove" ? "-" : " "}
                              </span>
                              <span class="min-w-0">{line.text}</span>
                            </div>
                          )}
                        </For>
                      </div>
                    </div>
                  </Show>

                  <Show when={item.kind === "args" && !isEditing()}>
                    <div class="divide-y divide-border rounded-lg border border-border bg-muted">
                      <For each={item.args ?? []}>
                        {(arg, _ai) => (
                          <div class="flex flex-wrap items-baseline justify-between gap-2 px-3 py-1.5 text-ui-sm">
                            <span class="font-mono text-muted-foreground">{arg.key}</span>
                            <span class="min-w-0 break-all font-mono text-foreground">
                              {arg.value}
                            </span>
                          </div>
                        )}
                      </For>
                    </div>
                  </Show>

                  <Show when={isEditing()}>
                    <div class="space-y-2 rounded-lg border border-border bg-muted p-2.5">
                      <span class="block text-ui-sm font-medium text-foreground">
                        {props.labels.editLabel}
                      </span>
                      <Show
                        when={item.kind === "args"}
                        fallback={
                          <Textarea
                            rows={5}
                            aria-label={props.labels.editLabel}
                            value={draftDiff()}
                            onInput={(e) => setDraftDiff(e.currentTarget.value)}
                            class="w-full rounded-lg border border-border bg-card p-2 font-mono text-ui-sm text-foreground focus:outline-none focus-key:underline"
                          />
                        }
                      >
                        <For each={item.args ?? []}>
                          {(arg, _ai) => (
                            <label class="flex flex-col gap-1 text-ui-sm sm:flex-row sm:items-center sm:justify-between">
                              <span class="font-mono text-muted-foreground">{arg.key}</span>
                              <Input
                                size="sm"
                                type="text"
                                disabled={arg.editable === false}
                                value={draftArgs()[arg.key] ?? arg.value}
                                onInput={(e) =>
                                  setDraftArgs((prev) => ({
                                    ...prev,
                                    [arg.key]: e.currentTarget.value,
                                  }))
                                }
                                class="w-full font-mono"
                              />
                            </label>
                          )}
                        </For>
                      </Show>
                    </div>
                  </Show>

                  <div class="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <Button
                      size="sm"
                      variant="outline"
                      type="button"
                      tabindex={isTop() ? 0 : -1}
                      onClick={() => props.onReject(item.id)}
                      class="text-destructive-text"
                    >
                      {props.labels.reject}
                    </Button>
                    <div class="flex items-center gap-2">
                      <Show
                        when={isEditing()}
                        fallback={
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              type="button"
                              tabindex={isTop() ? 0 : -1}
                              onClick={() => startEdit(item)}
                            >
                              {props.labels.change}
                            </Button>
                            <Button
                              size="sm"
                              variant="default"
                              type="button"
                              tabindex={isTop() ? 0 : -1}
                              onClick={() => props.onApprove(item.id)}
                            >
                              {props.labels.approve}
                            </Button>
                          </>
                        }
                      >
                        <Button
                          size="sm"
                          variant="outline"
                          type="button"
                          tabindex={isTop() ? 0 : -1}
                          onClick={() => setEditingId(null)}
                        >
                          {props.labels.cancelChange}
                        </Button>
                        <Button
                          size="sm"
                          variant="default"
                          type="button"
                          tabindex={isTop() ? 0 : -1}
                          onClick={() => commitEdit(item)}
                        >
                          {props.labels.applyChange}
                        </Button>
                      </Show>
                    </div>
                  </div>
                </article>
              );
            }}
          </For>
        </div>
        <Show when={pending()[1]}>
          {(next) => (
            <div class="flex items-center justify-between gap-2 px-1 text-ui-sm text-muted-foreground">
              <span>
                {props.labels.nextUp}: <span class="font-mono text-foreground">{next().tool}</span>{" "}
                — {next().title}
              </span>
            </div>
          )}
        </Show>
      </Show>
    </section>
  );
}
