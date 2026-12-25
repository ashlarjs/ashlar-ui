import { cn } from "../lib/utils";
import { Input } from "./input";
import { Button } from "./button";
import { ChoiceSelect } from "./select";
import { createSignal, createMemo, Show, For } from "solid-js";
import type { JSX } from "@solidjs/web";

export type ComputerUseProps = {
  /** Classes for the root element. */
  class?: string;
  url: string;
  pageTitle: string;
  status: "running" | "paused" | "handover" | "done" | "error";
  control: "agent" | "user";
  fields: readonly {
    id: string;
    label: string;
    value: string;
    kind: "text" | "select" | "button";
    options?: readonly string[];
    span?: 1 | 2;
  }[];
  activeFieldId?: string;
  cursor: { x: number; y: number; clicking?: boolean };
  steps: readonly {
    id: string;
    label: string;
    detail?: string;
    state: "done" | "active" | "pending" | "error";
  }[];
  onTakeOver: () => void;
  onHandBack: () => void;
  onTogglePause?: () => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFieldAction?: (fieldId: string) => void;
  labels: {
    agentBadge: string;
    userBadge: string;
    takeOver: string;
    handBack: string;
    pause: string;
    resume: string;
    stepsToggle: string;
    statusRunning: string;
    statusPaused: string;
    statusHandover: string;
    statusDone: string;
    statusError: string;
    browserRegion: string;
  };
};

export function ComputerUse(props: ComputerUseProps): JSX.Element {
  const [showTrail, setShowTrail] = createSignal(false);
  const isAgent = createMemo(() => props.control === "agent");
  const isRunning = createMemo(() => isAgent() && props.status === "running");
  const activeStep = createMemo(
    () => props.steps.find((s) => s.state === "active") ?? props.steps[props.steps.length - 1],
  );
  const doneCount = createMemo(() => props.steps.filter((s) => s.state === "done").length);
  const statusText = createMemo(() => {
    if (props.control === "user") return props.labels.statusHandover;
    if (props.status === "running") return props.labels.statusRunning;
    if (props.status === "paused") return props.labels.statusPaused;
    if (props.status === "done") return props.labels.statusDone;
    return props.labels.statusError;
  });
  const statusTone = createMemo(() =>
    props.status === "done"
      ? "text-success-text"
      : props.status === "error"
        ? "text-destructive-text"
        : "text-muted-foreground",
  );

  return (
    <section
      data-slot="computer-use"
      data-visualization=""
      class={cn(
        "w-full max-w-xl rounded-xl border border-border/60 bg-card shadow-sm text-foreground overflow-hidden",
        props.class,
      )}
    >
      <style>{`@keyframes cu-shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}@keyframes cu-ring{0%{transform:scale(.6);opacity:.85}100%{transform:scale(2);opacity:0}}.cu-shimmer{background:linear-gradient(90deg,currentColor 20%,color-mix(in oklab,currentColor 32%,transparent) 50%,currentColor 80%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:cu-shimmer 2.1s linear infinite}.cu-ring{animation:cu-ring .45s ease-out forwards}@media(prefers-reduced-motion:reduce){.cu-shimmer,.cu-ring{animation:none;color:inherit;background:none}}`}</style>
      <div class="flex flex-wrap items-center gap-2 border-b border-border bg-muted px-3 py-2">
        <div class="flex items-center gap-1.5" aria-hidden="true">
          <span class="h-2.5 w-2.5 rounded-full border border-border bg-card" />
          <span class="h-2.5 w-2.5 rounded-full border border-border bg-card" />
          <span class="h-2.5 w-2.5 rounded-full border border-border bg-card" />
        </div>
        <div class="min-w-0 flex-1 truncate rounded-lg border border-border bg-card px-2.5 py-1 text-ui-sm text-muted-foreground">
          {props.url}
        </div>
        <div class="flex items-center gap-1.5">
          <Show
            when={
              isAgent() &&
              props.onTogglePause &&
              (props.status === "running" || props.status === "paused")
            }
          >
            <Button
              size="sm"
              variant="outline"
              type="button"
              onClick={() => props.onTogglePause?.()}
            >
              {props.status === "running" ? props.labels.pause : props.labels.resume}
            </Button>
          </Show>
          <Show
            when={isAgent()}
            fallback={
              <Button size="sm" variant="default" type="button" onClick={() => props.onHandBack()}>
                {props.labels.handBack}
              </Button>
            }
          >
            <Button size="sm" variant="default" type="button" onClick={() => props.onTakeOver()}>
              {props.labels.takeOver}
            </Button>
          </Show>
        </div>
      </div>

      <div role="region" aria-label={props.labels.browserRegion} class="relative bg-card p-4">
        <div class="mb-3 flex items-center justify-between gap-2">
          <h3 class="text-ui font-medium text-foreground">{props.pageTitle}</h3>
          <span
            class={`text-ui-sm font-medium ${isAgent() ? "text-muted-foreground" : "text-success-text"}`}
          >
            {isAgent() ? props.labels.agentBadge : props.labels.userBadge}
          </span>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <For each={props.fields}>
            {(field) => {
              const active = () => isAgent() && props.activeFieldId === field.id;
              const colClass = () => (field.span === 2 ? "sm:col-span-2" : "");
              return (
                <div class={colClass()}>
                  <Show when={field.kind !== "button"}>
                    <label
                      class="mb-1 block text-ui-sm text-muted-foreground"
                      for={`cu-${field.id}`}
                    >
                      {field.label}
                    </label>
                  </Show>
                  <Show when={field.kind === "text"}>
                    <Input
                      size="sm"
                      id={`cu-${field.id}`}
                      type="text"
                      value={field.value}
                      disabled={isAgent()}
                      onInput={(e) => props.onFieldChange(field.id, e.currentTarget.value)}
                      class={`w-full rounded-lg border px-2.5 py-1.5 text-ui-sm outline-none focus-key:underline ${active() ? "border-foreground bg-muted text-foreground" : "border-border bg-card text-foreground"}`}
                    />
                  </Show>
                  <Show when={field.kind === "select"}>
                    <ChoiceSelect
                      id={`cu-${field.id}`}
                      label={field.label}
                      value={field.value}
                      disabled={isAgent()}
                      options={(field.options ?? []).map((value) => ({ value, label: value }))}
                      onChange={(v) => props.onFieldChange(field.id, v)}
                    />
                  </Show>
                  <Show when={field.kind === "button"}>
                    <button
                      type="button"
                      disabled={isAgent()}
                      onClick={() => props.onFieldAction?.(field.id)}
                      class={`w-full rounded-lg px-3 py-2 text-ui-sm font-medium outline-none focus-key:underline ${active() ? "bg-primary text-primary-foreground" : "border border-border bg-muted text-foreground"}`}
                    >
                      {field.label}
                    </button>
                  </Show>
                </div>
              );
            }}
          </For>
        </div>

        <Show when={isAgent()}>
          <div
            aria-hidden="true"
            style={{ left: `${props.cursor.x}%`, top: `${props.cursor.y}%` }}
            class="pointer-events-none absolute z-10 -translate-x-1 -translate-y-1 transition-[left,top] duration-500 ease-out motion-reduce:transition-none"
          >
            <Show when={props.cursor.clicking}>
              <span class="cu-ring absolute -left-2 -top-2 h-6 w-6 rounded-full border-2 border-foreground" />
            </Show>
            <svg width="18" height="20" viewBox="0 0 18 20" class="text-foreground drop-shadow-sm">
              <path
                d="M2 1.5L15.5 10.5L9.5 11.8L6.5 18L2 1.5Z"
                fill="currentColor"
                stroke="currentColor"
                stroke-width="1"
              />
            </svg>
            <span class="ml-3 -mt-1 inline-block rounded-lg bg-primary px-1.5 py-0.5 text-ui-sm leading-none text-primary-foreground">
              {props.labels.agentBadge}
            </span>
          </div>
        </Show>
      </div>

      <div class="border-t border-border bg-muted px-3.5 py-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="min-w-0 flex-1" aria-live="polite">
            <div
              class={`truncate text-ui-sm font-medium ${isRunning() ? "cu-shimmer" : "text-foreground"}`}
            >
              {activeStep()?.label ?? statusText()}
            </div>
            <Show when={activeStep()?.detail}>
              <div class="truncate text-ui-sm text-muted-foreground">{activeStep()?.detail}</div>
            </Show>
          </div>
          <div class="flex shrink-0 items-center gap-2">
            <span class={`text-ui-sm tabular-nums ${statusTone()}`}>
              {doneCount()}/{props.steps.length}
            </span>
            <Button
              size="sm"
              variant="outline"
              type="button"
              aria-expanded={showTrail() ? "true" : "false"}
              onClick={() => setShowTrail((v) => !v)}
            >
              {props.labels.stepsToggle}
            </Button>
          </div>
        </div>
        <Show when={showTrail()}>
          <ol class="mt-2.5 space-y-1 border-t border-border pt-2 text-ui-sm">
            <For each={props.steps}>
              {(step, index) => (
                <li class="flex items-center gap-2">
                  <span
                    class={`w-4 text-center tabular-nums ${step.state === "done" ? "text-foreground" : step.state === "error" ? "text-destructive-text" : "text-muted-foreground"}`}
                  >
                    {step.state === "done" ? "✓" : step.state === "error" ? "!" : index() + 1}
                  </span>
                  <span
                    class={
                      step.state === "active"
                        ? "font-medium text-foreground"
                        : "text-muted-foreground"
                    }
                  >
                    {step.label}
                  </span>
                </li>
              )}
            </For>
          </ol>
        </Show>
      </div>
    </section>
  );
}
