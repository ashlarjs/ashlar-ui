import { cn } from "../lib/utils";
import { Button } from "./button";
import { createMemo, For, Show } from "solid-js";

export type AutonomyLevel = 0 | 1 | 2;

export interface AutonomyStop {
  level: AutonomyLevel;
  label: string;
  description: string;
}

export interface AutonomyAction {
  id: string;
  label: string;
  detail?: string;
  minLevel: AutonomyLevel;
  locked: boolean;
}

export interface AutonomyDialLabels {
  title: string;
  dialAriaLabel: string;
  runsOnOwn: string;
  asksFirst: string;
  alwaysAsksBadge: string;
  lockAction: string;
  unlockAction: string;
  emptyActions: string;
}

export interface AutonomyDialProps {
  /** Classes for the root element. */
  class?: string;
  level: AutonomyLevel;
  stops: readonly AutonomyStop[];
  actions: readonly AutonomyAction[];
  labels: AutonomyDialLabels;
  onChangeLevel: (level: AutonomyLevel) => void;
  onToggleLock: (actionId: string) => void;
}

const STOP_COORDS: readonly { x: number; y: number }[] = [
  { x: 36.3, y: 53 },
  { x: 90, y: 22 },
  { x: 143.7, y: 53 },
];

export function AutonomyDial(props: AutonomyDialProps) {
  const activeStop = createMemo(
    () => props.stops.find((s) => s.level === props.level) ?? props.stops[0],
  );
  const counts = createMemo(() => {
    let auto = 0;
    let ask = 0;
    for (const a of props.actions) {
      if (a.locked || props.level < a.minLevel) ask += 1;
      else auto += 1;
    }
    return { auto, ask };
  });
  const angle = () => (props.level === 0 ? -60 : props.level === 1 ? 0 : 60);
  const arcPath = () =>
    props.level === 0
      ? ""
      : props.level === 1
        ? "M 36.3 53 A 62 62 0 0 1 90 22"
        : "M 36.3 53 A 62 62 0 0 1 143.7 53";

  const onRadioKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      props.onChangeLevel(Math.min(2, props.level + 1) as AutonomyLevel);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      props.onChangeLevel(Math.max(0, props.level - 1) as AutonomyLevel);
    } else if (e.key === "Home") {
      e.preventDefault();
      props.onChangeLevel(0);
    } else if (e.key === "End") {
      e.preventDefault();
      props.onChangeLevel(2);
    }
  };

  return (
    <section
      data-slot="autonomy-dial"
      data-visualization=""
      class={cn(
        "rounded-xl border border-border/60 bg-card shadow-sm p-4 text-foreground space-y-4",
        props.class,
      )}
    >
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="space-y-1 min-w-0">
          <h2 class="text-ui font-medium text-foreground">{props.labels.title}</h2>
          <Show when={activeStop()}>
            {(stop) => <p class="text-ui-sm text-muted-foreground">{stop().description}</p>}
          </Show>
        </div>
        <div class="flex flex-col items-center gap-2 shrink-0">
          <svg viewBox="0 0 180 100" class="w-40 h-22 overflow-visible" aria-hidden="true">
            <path
              d="M 36.3 53 A 62 62 0 0 1 143.7 53"
              fill="none"
              stroke="currentColor"
              stroke-width="6"
              stroke-linecap="round"
              class="text-muted-foreground opacity-30"
            />
            <Show when={arcPath()}>
              {(d) => (
                <path
                  d={d()}
                  fill="none"
                  stroke="currentColor"
                  stroke-width="6"
                  stroke-linecap="round"
                  class="text-success-text"
                />
              )}
            </Show>
            <g
              class="transition-transform duration-300 motion-reduce:transition-none text-foreground"
              style={{ transform: `rotate(${angle()}deg)`, "transform-origin": "90px 84px" }}
            >
              <line
                x1="90"
                y1="84"
                x2="90"
                y2="34"
                stroke="currentColor"
                stroke-width="3"
                stroke-linecap="round"
              />
              <circle cx="90" cy="84" r="6" fill="currentColor" />
            </g>
            <For each={STOP_COORDS}>
              {(pt, index) => (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={props.level === index() ? 6 : 4.5}
                  fill="currentColor"
                  class={`cursor-pointer ${props.level >= index() ? "text-foreground" : "text-muted-foreground opacity-60"}`}
                  onClick={() => props.onChangeLevel(index() as AutonomyLevel)}
                />
              )}
            </For>
          </svg>
          <div
            role="radiogroup"
            aria-label={props.labels.dialAriaLabel}
            class="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1 border border-border w-full sm:w-auto"
            onKeyDown={onRadioKeyDown}
          >
            <For each={props.stops}>
              {(stop) => {
                const active = () => props.level === stop.level;
                return (
                  <Button
                    size="sm"
                    variant="ghost"
                    type="button"
                    role="radio"
                    aria-checked={active() ? "true" : "false"}
                    tabindex={active() ? 0 : -1}
                    onClick={() => props.onChangeLevel(stop.level)}
                    class={`rounded-lg px-2.5 py-1 text-ui-sm font-medium outline-none focus-key:underline transition-colors motion-reduce:transition-none ${active() ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    {stop.label}
                  </Button>
                );
              }}
            </For>
          </div>
        </div>
      </div>

      <div class="space-y-2">
        <div class="grid grid-cols-2 gap-2 px-1 text-ui-sm">
          <div class="flex items-center gap-1.5 font-medium text-success-text">
            <span aria-hidden="true">●</span>
            <span>{props.labels.runsOnOwn}</span>
            <span class="tabular-nums text-muted-foreground">({counts().auto})</span>
          </div>
          <div class="flex items-center justify-end gap-1.5 font-medium text-muted-foreground">
            <span>{props.labels.asksFirst}</span>
            <span class="tabular-nums">({counts().ask})</span>
            <span aria-hidden="true">○</span>
          </div>
        </div>

        <Show
          when={props.actions.length > 0}
          fallback={
            <p class="rounded-lg border border-border bg-muted px-3 py-4 text-center text-ui-sm text-muted-foreground">
              {props.labels.emptyActions}
            </p>
          }
        >
          <div class="space-y-2">
            <For each={props.actions}>
              {(action) => {
                const asksFirst = () => action.locked || props.level < action.minLevel;
                return (
                  <div class="relative rounded-lg border border-border bg-muted p-1 overflow-hidden">
                    <div
                      aria-hidden="true"
                      class="pointer-events-none absolute inset-y-1 left-1/2 border-l border-border opacity-60"
                    />
                    <div
                      class="relative w-[64%] rounded-lg border border-border bg-card px-2.5 py-2 flex items-center justify-between gap-2 transition-transform duration-300 motion-reduce:transition-none"
                      style={{ transform: asksFirst() ? "translateX(56.25%)" : "translateX(0%)" }}
                    >
                      <div class="min-w-0 space-y-0.5">
                        <div class="flex items-center gap-1.5 min-w-0">
                          <span
                            aria-hidden="true"
                            class={`text-ui-sm shrink-0 ${action.locked ? "text-destructive-text" : asksFirst() ? "text-muted-foreground" : "text-success-text"}`}
                          >
                            {action.locked ? "■" : asksFirst() ? "○" : "●"}
                          </span>
                          <span class="text-ui-sm font-medium text-foreground truncate">
                            {action.label}
                          </span>
                        </div>
                        <Show when={action.locked || action.detail}>
                          <p
                            class={`text-ui-sm truncate ${action.locked ? "text-destructive-text" : "text-muted-foreground"}`}
                          >
                            {action.locked ? props.labels.alwaysAsksBadge : action.detail}
                          </p>
                        </Show>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        type="button"
                        aria-pressed={action.locked ? "true" : "false"}
                        aria-label={`${action.locked ? props.labels.unlockAction : props.labels.lockAction}: ${action.label}`}
                        onClick={() => props.onToggleLock(action.id)}
                        class={`shrink-0 rounded-lg border border-border px-2 py-1 text-ui-sm outline-none focus-key:underline ${action.locked ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          class="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="1.6"
                          aria-hidden="true"
                        >
                          <rect x="3" y="7.5" width="10" height="6.5" rx="1.5" />
                          <path
                            d={
                              action.locked
                                ? "M5.5 7.5V5a2.5 2.5 0 0 1 5 0v2.5"
                                : "M5.5 7.5V5a2.5 2.5 0 0 1 4.6-1.3"
                            }
                            stroke-linecap="round"
                          />
                        </svg>
                      </Button>
                    </div>
                  </div>
                );
              }}
            </For>
          </div>
        </Show>
      </div>
    </section>
  );
}
