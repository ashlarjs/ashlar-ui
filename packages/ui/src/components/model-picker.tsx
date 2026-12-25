import { cn } from "../lib/utils";
import { Switch } from "./switch";
import { Button } from "./button";
import { createMemo, createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export type ModelPickerProps = {
  /** Classes for the root element. */
  class?: string;
  models: readonly {
    id: string;
    name: string;
    provider: string;
    tag?: string;
    contextWindow: string;
    speed: number;
    quality: number;
    cost: number;
    ttftMs: number;
    inputPrice: number;
    outputPrice: number;
    supportsThinking: boolean;
  }[];
  selectedId: string;
  thinkingEnabled: boolean;
  thinkingEffort: string;
  effortOptions: readonly {
    id: string;
    label: string;
    budgetLabel: string;
    ttftDeltaMs: number;
    costDelta: number;
  }[];
  onSelect: (id: string) => void;
  onThinkingChange: (enabled: boolean) => void;
  onEffortChange: (effortId: string) => void;
  labels: {
    title: string;
    listLabel: string;
    speedLabel: string;
    qualityLabel: string;
    costLabel: string;
    ttftLabel: string;
    priceLabel: string;
    priceUnit: string;
    currencySymbol: string;
    msUnit: string;
    sUnit: string;
    previewTag: string;
    selectedTag: string;
    thinkingLabel: string;
    thinkingHint: string;
    thinkingUnsupported: string;
    effortLabel: string;
  };
};

export function ModelPicker(props: ModelPickerProps): JSX.Element {
  const [hoveredId, setHoveredId] = createSignal<string | null>(null);

  const selectedModel = createMemo(
    () => props.models.find((m) => m.id === props.selectedId) ?? props.models[0] ?? null,
  );
  const activeModel = createMemo(() => {
    const h = hoveredId();
    return (h ? props.models.find((m) => m.id === h) : null) ?? selectedModel();
  });
  const isPreviewing = createMemo(() => Boolean(hoveredId() && hoveredId() !== props.selectedId));
  const activeEffort = createMemo(
    () =>
      props.effortOptions.find((e) => e.id === props.thinkingEffort) ??
      props.effortOptions[0] ??
      null,
  );
  const thinkingAvailable = createMemo(() => Boolean(selectedModel()?.supportsThinking));
  const thinkingOpen = createMemo(() => props.thinkingEnabled && thinkingAvailable());

  const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

  const metrics = createMemo(() => {
    const m = activeModel();
    if (!m) return { speed: 0, quality: 0, cost: 0, ttftText: "—", priceText: "—" };
    const eff = props.thinkingEnabled && m.supportsThinking ? activeEffort() : null;
    const speed = clamp(m.speed - (eff ? Math.round(eff.ttftDeltaMs / 180) : 0));
    const quality = clamp(m.quality + (eff ? Math.min(12, Math.round(eff.costDelta * 0.45)) : 0));
    const cost = clamp(m.cost + (eff ? eff.costDelta : 0));
    const totalMs = m.ttftMs + (eff ? eff.ttftDeltaMs : 0);
    const ttftText =
      totalMs < 1000
        ? `${Math.round(totalMs)} ${props.labels.msUnit}`
        : `${(totalMs / 1000).toFixed(2)} ${props.labels.sUnit}`;
    const c = props.labels.currencySymbol;
    const priceText = `${c}${m.inputPrice.toFixed(2)} / ${c}${m.outputPrice.toFixed(2)} ${props.labels.priceUnit}`;
    return { speed, quality, cost, ttftText, priceText };
  });

  const bars = createMemo(() => [
    { label: props.labels.speedLabel, value: metrics().speed },
    { label: props.labels.qualityLabel, value: metrics().quality },
    { label: props.labels.costLabel, value: metrics().cost },
  ]);

  const handleListKeyDown = (e: KeyboardEvent) => {
    const list = props.models;
    if (!list.length) return;
    const cur = activeModel();
    const idx = cur ? list.findIndex((m) => m.id === cur.id) : 0;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = list[(idx + 1) % list.length];
      if (next) {
        setHoveredId(next.id);
        props.onSelect(next.id);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = list[(idx - 1 + list.length) % list.length];
      if (prev) {
        setHoveredId(prev.id);
        props.onSelect(prev.id);
      }
    }
  };

  return (
    <section
      data-slot="model-picker"
      data-visualization=""
      aria-label={props.labels.title}
      class={cn(
        "w-full max-w-md overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm text-ui text-foreground",
        props.class,
      )}
    >
      <div
        role="listbox"
        aria-label={props.labels.listLabel}
        onPointerLeave={() => setHoveredId(null)}
        onKeyDown={handleListKeyDown}
        class="flex flex-col gap-1 p-2"
      >
        <For each={props.models}>
          {(model, index) => {
            const selected = () => props.selectedId === model.id;
            const highlighted = () => activeModel()?.id === model.id;
            return (
              <button
                type="button"
                role="option"
                tabindex={selected() ? 0 : -1}
                aria-selected={selected() ? "true" : "false"}
                data-index={index()}
                onPointerEnter={() => setHoveredId(model.id)}
                onFocus={() => setHoveredId(model.id)}
                onClick={() => props.onSelect(model.id)}
                class={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors motion-reduce:transition-none outline-none focus-key:underline ${highlighted() ? "bg-muted text-foreground" : "text-foreground hover:bg-muted/60"}`}
              >
                <span class="min-w-0 flex-1">
                  <span class="flex items-center gap-2">
                    <span class="truncate font-medium">{model.name}</span>
                    <Show when={Boolean(model.tag)}>
                      <span class="shrink-0 rounded-lg border border-border bg-card px-1.5 py-0.5 text-ui-sm text-muted-foreground">
                        {model.tag}
                      </span>
                    </Show>
                  </span>
                  <span class="block truncate text-ui-sm text-muted-foreground tabular-nums">
                    {model.provider} · {model.contextWindow}
                  </span>
                </span>
                <span
                  class={`shrink-0 text-ui-sm font-medium ${selected() ? "text-foreground" : "text-muted-foreground"}`}
                >
                  {selected() ? "✓" : ""}
                </span>
              </button>
            );
          }}
        </For>
      </div>
      <div class="border-t border-border bg-muted px-3.5 py-3">
        <div class="mb-2 flex items-center justify-between gap-2 text-ui-sm">
          <span class="truncate font-medium text-foreground">{activeModel()?.name}</span>
          <span class="shrink-0 text-muted-foreground">
            {isPreviewing() ? props.labels.previewTag : props.labels.selectedTag}
          </span>
        </div>
        <div class="flex flex-col gap-1.5">
          <For each={bars()}>
            {(bar, index) => (
              <div data-index={index()} class="flex items-center gap-2.5 text-ui-sm">
                <span class="w-16 shrink-0 text-muted-foreground">{bar.label}</span>
                <div class="h-1.5 flex-1 overflow-hidden rounded-full border border-border bg-card">
                  <div
                    class="h-full rounded-full bg-primary transition-[width] duration-200 ease-out motion-reduce:transition-none"
                    style={{ width: `${bar.value}%` }}
                  />
                </div>
                <span class="w-8 shrink-0 text-right text-foreground tabular-nums">
                  {bar.value}
                </span>
              </div>
            )}
          </For>
        </div>
        <dl class="mt-2.5 grid grid-cols-2 gap-2 rounded-lg border border-border bg-card px-2.5 py-2 text-ui-sm">
          <div>
            <dt class="text-muted-foreground">{props.labels.ttftLabel}</dt>
            <dd class="font-medium text-foreground tabular-nums">{metrics().ttftText}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">{props.labels.priceLabel}</dt>
            <dd class="truncate font-medium text-foreground tabular-nums">{metrics().priceText}</dd>
          </div>
        </dl>
      </div>
      <div class="border-t border-border px-3.5 py-3">
        <div class="flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="text-ui-sm font-medium text-foreground">{props.labels.thinkingLabel}</div>
            <p class="truncate text-ui-sm text-muted-foreground">
              {thinkingAvailable() ? props.labels.thinkingHint : props.labels.thinkingUnsupported}
            </p>
          </div>
          <Switch
            checked={thinkingOpen()}
            disabled={!thinkingAvailable()}
            aria-label={props.labels.thinkingLabel}
            onChange={(v) => props.onThinkingChange(v)}
          />
        </div>
        <div
          aria-hidden={thinkingOpen() ? "false" : "true"}
          class={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${thinkingOpen() ? "mt-2.5 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"}`}
        >
          <div class="overflow-hidden">
            <div class="mb-1.5 flex items-center justify-between text-ui-sm">
              <span class="text-muted-foreground">{props.labels.effortLabel}</span>
              <span class="text-foreground tabular-nums">{activeEffort()?.budgetLabel}</span>
            </div>
            <div
              role="radiogroup"
              aria-label={props.labels.effortLabel}
              class="flex gap-1 rounded-lg border border-border bg-muted p-1"
            >
              <For each={props.effortOptions}>
                {(opt, index) => {
                  const active = () => props.thinkingEffort === opt.id;
                  return (
                    <Button
                      size="sm"
                      variant="ghost"
                      type="button"
                      role="radio"
                      disabled={!thinkingOpen()}
                      tabindex={thinkingOpen() && active() ? 0 : -1}
                      aria-checked={active() ? "true" : "false"}
                      data-index={index()}
                      onClick={() => props.onEffortChange(opt.id)}
                      class={`flex-1 rounded-lg px-2 py-1 text-ui-sm font-medium transition-colors motion-reduce:transition-none outline-none focus-key:underline ${active() ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      {opt.label}
                    </Button>
                  );
                }}
              </For>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
