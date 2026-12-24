import { cn } from "../lib/utils";
import { Button } from "./button";
import { createMemo, Show, For } from "solid-js";
import type { JSX } from "@solidjs/web";

export type VoiceSessionProps = {
  /** Classes for the root element. */
  class?: string;
  status: "live" | "muted" | "ended";
  speaker: "user" | "agent" | "silence";
  elapsedSec: number;
  userWave: readonly number[];
  agentWave: readonly number[];
  pauseWindow: { startIdx: number; endIdx: number; ms: number };
  transcript: readonly {
    id: string;
    speaker: "user" | "agent";
    words: readonly string[];
    partial?: boolean;
    pauseBeforeMs?: number;
  }[];
  latencyBudgetMs: number;
  latencyStages: readonly { id: string; label: string; ms: number }[];
  onToggleMute: () => void;
  onEndCall: () => void;
  onRestart?: () => void;
  labels: {
    title: string;
    userVoice: string;
    agentVoice: string;
    pauseLabel: string;
    latencyTitle: string;
    budgetLabel: string;
    withinBudget: string;
    overBudget: string;
    mute: string;
    unmute: string;
    endCall: string;
    restart: string;
    statusLive: string;
    statusMuted: string;
    statusEnded: string;
    waveformAria: string;
    msUnit: string;
  };
};

export function VoiceSession(props: VoiceSessionProps): JSX.Element {
  const totalLatency = createMemo(() => props.latencyStages.reduce((sum, s) => sum + s.ms, 0));
  const overBudget = createMemo(() => totalLatency() > props.latencyBudgetMs);
  const deltaMs = createMemo(() => Math.abs(props.latencyBudgetMs - totalLatency()));
  const scaleMax = createMemo(() =>
    Math.max(props.latencyBudgetMs * 1.25, totalLatency() * 1.06, 1),
  );
  const budgetPct = createMemo(() => Math.min(100, (props.latencyBudgetMs / scaleMax()) * 100));
  const slotCount = createMemo(() => Math.max(props.userWave.length, props.agentWave.length, 1));
  const stepX = createMemo(() => 320 / slotCount());
  const pauseRect = createMemo(() => {
    const start = Math.max(0, Math.min(slotCount(), props.pauseWindow.startIdx));
    const end = Math.max(start, Math.min(slotCount(), props.pauseWindow.endIdx));
    const x = start * stepX();
    const w = Math.max(10, (end - start) * stepX());
    return { x, w, cx: x + w / 2 };
  });
  const clock = createMemo(() => {
    const m = Math.floor(props.elapsedSec / 60);
    const s = props.elapsedSec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  });
  const stageOpacity = ["1", "0.72", "0.48", "0.28"];

  return (
    <section
      data-slot="voice-session"
      data-visualization=""
      class={cn(
        "w-full max-w-xl rounded-xl border border-border/60 bg-card shadow-sm text-foreground overflow-hidden",
        props.class,
      )}
    >
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted px-3.5 py-2.5">
        <div class="flex items-center gap-2">
          <span
            class={`h-2 w-2 rounded-full ${props.status === "live" ? "bg-primary" : "border border-border bg-card"}`}
            aria-hidden="true"
          />
          <h3 class="text-ui font-medium text-foreground">{props.labels.title}</h3>
          <span class="text-ui-sm text-muted-foreground">
            {props.status === "live"
              ? props.labels.statusLive
              : props.status === "muted"
                ? props.labels.statusMuted
                : props.labels.statusEnded}
          </span>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-ui-sm tabular-nums text-muted-foreground">{clock()}</span>
          <Show
            when={props.status !== "ended"}
            fallback={
              <Show when={props.onRestart}>
                <Button
                  size="sm"
                  variant="default"
                  type="button"
                  onClick={() => props.onRestart?.()}
                >
                  {props.labels.restart}
                </Button>
              </Show>
            }
          >
            <Button
              size="sm"
              variant="outline"
              type="button"
              aria-pressed={props.status === "muted" ? "true" : "false"}
              onClick={() => props.onToggleMute()}
            >
              {props.status === "muted" ? props.labels.unmute : props.labels.mute}
            </Button>
            <Button
              size="sm"
              variant="outline"
              type="button"
              onClick={() => props.onEndCall()}
              class="text-destructive-text"
            >
              {props.labels.endCall}
            </Button>
          </Show>
        </div>
      </div>

      <div class="space-y-3 p-3.5">
        <div class="rounded-lg border border-border bg-muted p-2.5">
          <div class="mb-1.5 flex items-center justify-between text-ui-sm">
            <span
              class={
                props.speaker === "user" ? "font-medium text-foreground" : "text-muted-foreground"
              }
            >
              {props.labels.userVoice}
            </span>
            <span
              class={`tabular-nums ${props.pauseWindow.ms > props.latencyBudgetMs ? "text-destructive-text" : "text-success-text"}`}
            >
              {props.labels.pauseLabel}: {props.pauseWindow.ms} {props.labels.msUnit}
            </span>
            <span
              class={
                props.speaker === "agent" ? "font-medium text-foreground" : "text-muted-foreground"
              }
            >
              {props.labels.agentVoice}
            </span>
          </div>
          <svg
            viewBox="0 0 320 92"
            role="img"
            aria-label={props.labels.waveformAria}
            class="h-24 w-full text-foreground"
          >
            <rect
              x={pauseRect().x}
              y="4"
              width={pauseRect().w}
              height="84"
              rx="4"
              fill="currentColor"
              opacity="0.08"
            />
            <line
              x1={pauseRect().x}
              y1="6"
              x2={pauseRect().x}
              y2="86"
              stroke="currentColor"
              stroke-dasharray="2 2"
              opacity="0.35"
            />
            <line
              x1={pauseRect().x + pauseRect().w}
              y1="6"
              x2={pauseRect().x + pauseRect().w}
              y2="86"
              stroke="currentColor"
              stroke-dasharray="2 2"
              opacity="0.35"
            />
            <line x1="0" y1="46" x2="320" y2="46" stroke="currentColor" opacity="0.14" />
            <For each={props.userWave}>
              {(amp, index) => {
                const h = () => Math.max(2, Math.min(1, amp) * 32);
                return (
                  <rect
                    x={index() * stepX() + 1}
                    y={24 - h() / 2}
                    width={Math.max(2, stepX() - 2)}
                    height={h()}
                    rx="1.5"
                    fill="currentColor"
                    opacity={props.speaker === "user" ? "0.92" : "0.45"}
                  />
                );
              }}
            </For>
            <For each={props.agentWave}>
              {(amp, index) => {
                const h = () => Math.max(2, Math.min(1, amp) * 32);
                return (
                  <rect
                    x={index() * stepX() + 1}
                    y={68 - h() / 2}
                    width={Math.max(2, stepX() - 2)}
                    height={h()}
                    rx="1.5"
                    fill="currentColor"
                    opacity={props.speaker === "agent" ? "0.92" : "0.45"}
                  />
                );
              }}
            </For>
            <text
              x={Math.max(26, Math.min(294, pauseRect().cx))}
              y="49"
              text-anchor="middle"
              font-size="9"
              fill="currentColor"
              opacity="0.85"
            >
              {props.pauseWindow.ms} {props.labels.msUnit}
            </text>
          </svg>
        </div>

        <div role="log" aria-live="polite" class="max-h-36 space-y-2 overflow-y-auto pr-1">
          <For each={props.transcript}>
            {(turn) => (
              <div class="space-y-0.5 text-ui-sm">
                <div class="flex items-center gap-2 text-muted-foreground">
                  <span class="font-medium text-foreground">
                    {turn.speaker === "user" ? props.labels.userVoice : props.labels.agentVoice}
                  </span>
                  <Show when={turn.pauseBeforeMs !== undefined}>
                    <span class="tabular-nums">
                      +{turn.pauseBeforeMs} {props.labels.msUnit}
                    </span>
                  </Show>
                </div>
                <p class="leading-relaxed text-foreground">
                  <For each={turn.words}>
                    {(word, wi) => (
                      <span
                        class={turn.partial && wi() === turn.words.length - 1 ? "underline" : ""}
                      >
                        {wi() > 0 ? " " : ""}
                        {word}
                      </span>
                    )}
                  </For>
                </p>
              </div>
            )}
          </For>
        </div>

        <div class="border-t border-border pt-3">
          <div class="mb-1.5 flex flex-wrap items-baseline justify-between gap-2 text-ui-sm">
            <span class="font-medium text-foreground">{props.labels.latencyTitle}</span>
            <span
              class={`tabular-nums ${overBudget() ? "text-destructive-text" : "text-success-text"}`}
            >
              {totalLatency()} / {props.latencyBudgetMs} {props.labels.msUnit} (
              {overBudget() ? props.labels.overBudget : props.labels.withinBudget}: {deltaMs()}{" "}
              {props.labels.msUnit})
            </span>
          </div>
          <div class="relative h-3 w-full overflow-hidden rounded-lg bg-muted">
            <div class="flex h-full w-full">
              <For each={props.latencyStages}>
                {(stage, index) => (
                  <div
                    title={`${stage.label}: ${stage.ms} ${props.labels.msUnit}`}
                    style={{
                      width: `${(stage.ms / scaleMax()) * 100}%`,
                      opacity: stageOpacity[index() % stageOpacity.length] ?? "0.5",
                    }}
                    class={`h-full transition-[width] duration-300 motion-reduce:transition-none ${overBudget() ? "bg-destructive-text" : "bg-primary"}`}
                  />
                )}
              </For>
            </div>
            <div
              aria-hidden="true"
              style={{ left: `${budgetPct()}%` }}
              class="absolute top-0 bottom-0 w-0.5 bg-foreground"
            />
          </div>
          <div class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <For each={props.latencyStages}>
              {(stage, index) => (
                <div class="flex items-center justify-between gap-1.5 rounded-lg bg-muted px-2 py-1 text-ui-sm">
                  <span class="flex items-center gap-1.5 truncate text-muted-foreground">
                    <span
                      style={{ opacity: stageOpacity[index() % stageOpacity.length] ?? "0.5" }}
                      class="h-2 w-2 shrink-0 rounded-full bg-primary"
                    />
                    <span class="truncate">{stage.label}</span>
                  </span>
                  <span class="shrink-0 tabular-nums text-foreground">
                    {stage.ms} {props.labels.msUnit}
                  </span>
                </div>
              )}
            </For>
          </div>
        </div>
      </div>
    </section>
  );
}
