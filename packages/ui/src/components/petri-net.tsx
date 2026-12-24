import { cn } from "../lib/utils";
import { Button } from "./button";
import { createMemo, For, Show } from "solid-js";

export interface PetriPlace {
  id: string;
  label: string;
  tokens: number;
  x: number;
  y: number;
}

export interface PetriArcRef {
  placeId: string;
  weight?: number;
}

export interface PetriTransition {
  id: string;
  label: string;
  kind: "agent" | "human";
  actor?: string;
  x: number;
  y: number;
  inputs: readonly PetriArcRef[];
  outputs: readonly PetriArcRef[];
}

export interface PetriNetLabels {
  title: string;
  netAriaLabel: string;
  agentBadge: string;
  humanBadge: string;
  readyStatus: string;
  waitingApproval: string;
  blockedStatus: string;
  fireAction: string;
  approveAction: string;
  stepAgents: string;
  resetAction: string;
  inputsHeading: string;
  tokensUnit: string;
  selectHint: string;
}

export interface PetriNetProps {
  /** Classes for the root element. */
  class?: string;
  places: readonly PetriPlace[];
  transitions: readonly PetriTransition[];
  selectedTransitionId: string | null;
  viewBox?: string;
  labels: PetriNetLabels;
  onFire: (transitionId: string) => void;
  onSelectTransition: (transitionId: string | null) => void;
  onStepAgents?: () => void;
  onReset?: () => void;
}

function clipArc(px: number, py: number, tx: number, ty: number, placeToTrans: boolean) {
  const dx = placeToTrans ? tx - px : px - tx;
  const dy = placeToTrans ? ty - py : py - ty;
  const dist = Math.hypot(dx, dy) || 1;
  const tBox = Math.min(50 / Math.max(Math.abs(dx), 0.001), 24 / Math.max(Math.abs(dy), 0.001));
  if (placeToTrans) {
    return {
      x1: px + (dx / dist) * 21,
      y1: py + (dy / dist) * 21,
      x2: tx - dx * tBox,
      y2: ty - dy * tBox,
    };
  }
  return {
    x1: tx + dx * tBox,
    y1: ty + dy * tBox,
    x2: px - (dx / dist) * 23,
    y2: py - (dy / dist) * 23,
  };
}

function dotOffsets(count: number): readonly { dx: number; dy: number }[] {
  if (count === 1) return [{ dx: 0, dy: 0 }];
  if (count === 2)
    return [
      { dx: -6, dy: 0 },
      { dx: 6, dy: 0 },
    ];
  if (count === 3)
    return [
      { dx: 0, dy: -5 },
      { dx: -6, dy: 5 },
      { dx: 6, dy: 5 },
    ];
  return [];
}

export function PetriNet(props: PetriNetProps) {
  const placeMap = createMemo(() => new Map(props.places.map((p) => [p.id, p])));

  const evalTransition = (t: PetriTransition) => {
    let met = 0;
    for (const inp of t.inputs) {
      if ((placeMap().get(inp.placeId)?.tokens ?? 0) >= (inp.weight ?? 1)) met += 1;
    }
    return { met, total: t.inputs.length, enabled: t.inputs.length > 0 && met === t.inputs.length };
  };

  const readyAgents = createMemo(() =>
    props.transitions.filter((t) => t.kind === "agent" && evalTransition(t).enabled),
  );
  const waitingHumans = createMemo(() =>
    props.transitions.filter((t) => t.kind === "human" && evalTransition(t).enabled),
  );
  const selected = createMemo(
    () => props.transitions.find((t) => t.id === props.selectedTransitionId) ?? null,
  );

  return (
    <section
      data-slot="petri-net"
      data-visualization=""
      class={cn(
        "rounded-xl border border-border/60 bg-card shadow-sm p-4 text-foreground space-y-3",
        props.class,
      )}
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="space-y-0.5">
          <h2 class="text-ui font-medium text-foreground">{props.labels.title}</h2>
          <p class="text-ui-sm text-muted-foreground">{props.labels.selectHint}</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <Show when={props.onStepAgents}>
            {(step) => (
              <Button
                size="sm"
                variant="default"
                type="button"
                disabled={readyAgents().length === 0}
                onClick={() => step()()}
              >
                {props.labels.stepAgents} ({readyAgents().length})
              </Button>
            )}
          </Show>
          <Show when={props.onReset}>
            {(reset) => (
              <Button size="sm" variant="outline" type="button" onClick={() => reset()()}>
                {props.labels.resetAction}
              </Button>
            )}
          </Show>
        </div>
      </div>

      <Show when={waitingHumans().length > 0}>
        <div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted px-3 py-2">
          <div class="flex items-center gap-2 text-ui-sm">
            <span aria-hidden="true" class="text-destructive-text">
              ◆
            </span>
            <span class="font-medium text-foreground">{props.labels.waitingApproval}:</span>
            <span class="text-muted-foreground">
              {waitingHumans()
                .map((t) => t.label)
                .join(", ")}
            </span>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <For each={waitingHumans()}>
              {(t) => (
                <Button
                  size="sm"
                  variant="default"
                  type="button"
                  onClick={() => props.onFire(t.id)}
                >
                  {props.labels.approveAction}: {t.label}
                </Button>
              )}
            </For>
          </div>
        </div>
      </Show>

      <div class="overflow-x-auto rounded-lg border border-border bg-muted p-2">
        <svg
          viewBox={props.viewBox ?? "0 0 784 260"}
          class="w-full h-auto min-w-[600px]"
          role="group"
          aria-label={props.labels.netAriaLabel}
        >
          <defs>
            <marker
              id="petri-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="currentColor" />
            </marker>
          </defs>
          <For each={props.transitions}>
            {(t) => {
              const st = () => evalTransition(t);
              return (
                <>
                  <For each={t.inputs}>
                    {(inp) => {
                      const pl = () => placeMap().get(inp.placeId);
                      return (
                        <Show when={pl()}>
                          {(p) => {
                            const pts = () => clipArc(p().x, p().y, t.x, t.y, true);
                            const ready = () => p().tokens >= (inp.weight ?? 1);
                            return (
                              <line
                                x1={pts().x1}
                                y1={pts().y1}
                                x2={pts().x2}
                                y2={pts().y2}
                                stroke="currentColor"
                                stroke-width={ready() ? 2 : 1.3}
                                stroke-dasharray={ready() ? undefined : "4 3"}
                                marker-end="url(#petri-arrow)"
                                class={
                                  ready() ? "text-success-text" : "text-muted-foreground opacity-45"
                                }
                              />
                            );
                          }}
                        </Show>
                      );
                    }}
                  </For>
                  <For each={t.outputs}>
                    {(out) => {
                      const pl = () => placeMap().get(out.placeId);
                      return (
                        <Show when={pl()}>
                          {(p) => {
                            const pts = () => clipArc(p().x, p().y, t.x, t.y, false);
                            return (
                              <line
                                x1={pts().x1}
                                y1={pts().y1}
                                x2={pts().x2}
                                y2={pts().y2}
                                stroke="currentColor"
                                stroke-width={st().enabled ? 1.8 : 1.3}
                                marker-end="url(#petri-arrow)"
                                class={
                                  st().enabled
                                    ? "text-foreground opacity-80"
                                    : "text-muted-foreground opacity-45"
                                }
                              />
                            );
                          }}
                        </Show>
                      );
                    }}
                  </For>
                </>
              );
            }}
          </For>

          <For each={props.places}>
            {(p) => (
              <g class={p.tokens > 0 ? "text-foreground" : "text-muted-foreground"}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="20"
                  fill="currentColor"
                  fill-opacity={p.tokens > 0 ? "0.09" : "0.03"}
                  stroke="currentColor"
                  stroke-width={p.tokens > 0 ? 2 : 1.4}
                />
                <Show when={p.tokens > 0 && p.tokens <= 3}>
                  <For each={dotOffsets(p.tokens)}>
                    {(o) => (
                      <circle
                        cx={p.x + o.dx}
                        cy={p.y + o.dy}
                        r="3.8"
                        fill="currentColor"
                        class="text-success-text"
                      />
                    )}
                  </For>
                </Show>
                <Show when={p.tokens > 3}>
                  <text
                    x={p.x}
                    y={p.y + 4}
                    text-anchor="middle"
                    font-size="12"
                    font-weight="600"
                    fill="currentColor"
                    class="tabular-nums"
                  >
                    {p.tokens}
                  </text>
                </Show>
                <text
                  x={p.x}
                  y={p.y + 34}
                  text-anchor="middle"
                  font-size="11"
                  fill="currentColor"
                  class="text-muted-foreground"
                >
                  {p.label}
                </text>
              </g>
            )}
          </For>

          <For each={props.transitions}>
            {(t) => {
              const st = () => evalTransition(t);
              const isSelected = () => props.selectedTransitionId === t.id;
              const tone = () =>
                t.kind === "human" && st().enabled
                  ? "text-destructive-text"
                  : st().enabled
                    ? "text-success-text"
                    : "text-muted-foreground";
              const activate = () => {
                props.onSelectTransition(t.id);
                if (t.kind === "agent" && st().enabled) props.onFire(t.id);
              };
              return (
                <g
                  role="button"
                  tabindex={0}
                  aria-pressed={isSelected() ? "true" : "false"}
                  aria-label={`${t.label} (${st().met}/${st().total})`}
                  class={`cursor-pointer outline-none focus-key:underline ${tone()}`}
                  onClick={activate}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      activate();
                    }
                  }}
                >
                  <Show when={t.kind === "human" && st().enabled}>
                    <rect
                      x={t.x - 52}
                      y={t.y - 26}
                      width="104"
                      height="52"
                      rx="11"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-dasharray="4 3"
                    />
                  </Show>
                  <rect
                    x={t.x - 48}
                    y={t.y - 22}
                    width="96"
                    height="44"
                    rx="8"
                    fill="currentColor"
                    fill-opacity={st().enabled ? "0.12" : "0.04"}
                    stroke="currentColor"
                    stroke-width={isSelected() ? 2.4 : 1.6}
                  />
                  <text
                    x={t.x}
                    y={t.y - 3}
                    text-anchor="middle"
                    font-size="11.5"
                    font-weight="600"
                    fill="currentColor"
                    class="text-foreground"
                  >
                    {t.label}
                  </text>
                  <text
                    x={t.x}
                    y={t.y + 13}
                    text-anchor="middle"
                    font-size="10"
                    fill="currentColor"
                    class="tabular-nums"
                  >
                    {t.kind === "human"
                      ? st().enabled
                        ? props.labels.waitingApproval
                        : props.labels.humanBadge
                      : `${props.labels.agentBadge} · ${st().met}/${st().total}`}
                  </text>
                </g>
              );
            }}
          </For>
        </svg>
      </div>

      <Show when={selected()}>
        {(t) => {
          const st = () => evalTransition(t());
          return (
            <div class="rounded-lg border border-border bg-muted p-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div class="space-y-1 min-w-0">
                <div class="flex flex-wrap items-center gap-2 text-ui-sm">
                  <span class="font-medium text-foreground">{t().label}</span>
                  <span class="rounded-lg border border-border bg-card px-2 py-0.5 text-muted-foreground">
                    {t().kind === "human" ? props.labels.humanBadge : props.labels.agentBadge}
                  </span>
                  <span
                    class={`font-medium ${t().kind === "human" && st().enabled ? "text-destructive-text" : st().enabled ? "text-success-text" : "text-muted-foreground"}`}
                  >
                    {st().enabled
                      ? t().kind === "human"
                        ? props.labels.waitingApproval
                        : props.labels.readyStatus
                      : props.labels.blockedStatus}
                  </span>
                </div>
                <div class="flex flex-wrap items-center gap-1.5 text-ui-sm text-muted-foreground">
                  <span>{props.labels.inputsHeading}:</span>
                  <For each={t().inputs}>
                    {(inp) => {
                      const pl = () => placeMap().get(inp.placeId);
                      const need = inp.weight ?? 1;
                      const have = () => pl()?.tokens ?? 0;
                      const ok = () => have() >= need;
                      return (
                        <span
                          class={`rounded-lg border border-border bg-card px-2 py-0.5 tabular-nums ${ok() ? "text-foreground" : "text-muted-foreground"}`}
                        >
                          {ok() ? "✓" : "○"} {pl()?.label ?? inp.placeId} ({have()}/{need}{" "}
                          {props.labels.tokensUnit})
                        </span>
                      );
                    }}
                  </For>
                </div>
              </div>
              <Button
                size="sm"
                variant="default"
                type="button"
                disabled={!st().enabled}
                onClick={() => props.onFire(t().id)}
                class="shrink-0"
              >
                {t().kind === "human" ? props.labels.approveAction : props.labels.fireAction}
              </Button>
            </div>
          );
        }}
      </Show>
    </section>
  );
}
