import { cn } from "../lib/utils";
import { Input } from "./input";
import { Button } from "./button";
import { createMemo, createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export type DecisionCardRisk = "low" | "medium" | "high";

export interface DecisionCardOption {
  id: string;
  label: string;
  description?: string;
  preview?: string;
  previewLabel?: string;
  recommended?: boolean;
  risk?: DecisionCardRisk;
}

export type DecisionCardDecision =
  | { status: "approved"; optionId: string }
  | { status: "declined" }
  | { status: "custom"; text: string };

export interface DecisionCardLabels {
  approve: string;
  decline: string;
  sendCustom: string;
  customPlaceholder: string;
  customRowLabel: string;
  previewShow: string;
  previewHide: string;
  recommended: string;
  riskHigh: string;
  riskMedium: string;
  approvedStatus: string;
  declinedStatus: string;
  customStatus: string;
  changeAction: string;
  optionsAriaLabel: string;
}

export interface DecisionCardProps {
  /** Classes for the root element. */
  class?: string;
  question: string;
  context?: string;
  kicker?: string;
  options: DecisionCardOption[];
  selectedId?: string | null;
  customText?: string;
  decision?: DecisionCardDecision | null;
  disabled?: boolean;
  labels: DecisionCardLabels;
  onSelect: (optionId: string) => void;
  onCustomChange: (text: string) => void;
  onApprove: (optionId: string) => void;
  onDecline: () => void;
  onSubmitCustom: (text: string) => void;
  onReset?: () => void;
}

export function DecisionCard(props: DecisionCardProps): JSX.Element {
  const [showPreview, setShowPreview] = createSignal(true);
  const [mode, setMode] = createSignal<"option" | "custom">("option");
  let customInput: HTMLInputElement | undefined;

  const activeOption = createMemo(
    () => props.options.find((o) => o.id === props.selectedId) ?? null,
  );
  const trimmedCustom = createMemo(() => (props.customText ?? "").trim());
  const isCustomSubmit = createMemo(() => mode() === "custom" && trimmedCustom().length > 0);
  const canSubmit = createMemo(
    () => !props.disabled && (isCustomSubmit() || activeOption() !== null),
  );

  const resolvedView = createMemo(() => {
    const d = props.decision;
    if (!d) return null;
    if (d.status === "approved") {
      const opt = props.options.find((o) => o.id === d.optionId);
      return {
        symbol: "✓",
        status: props.labels.approvedStatus,
        detail: opt?.label ?? d.optionId,
        tone: "text-foreground",
      };
    }
    if (d.status === "declined") {
      return {
        symbol: "×",
        status: props.labels.declinedStatus,
        detail: "",
        tone: "text-destructive-text",
      };
    }
    return {
      symbol: "✎",
      status: props.labels.customStatus,
      detail: d.text,
      tone: "text-foreground",
    };
  });

  const submitPrimary = () => {
    if (props.disabled) return;
    if (isCustomSubmit()) {
      props.onSubmitCustom(trimmedCustom());
      return;
    }
    const opt = activeOption();
    if (opt) props.onApprove(opt.id);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (props.decision || props.disabled) return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
      if (e.key === "Escape") e.target.blur();
      return;
    }
    const num = Number(e.key);
    if (e.key.length === 1 && num >= 1 && num <= props.options.length) {
      const opt = props.options[num - 1];
      if (opt) {
        e.preventDefault();
        setMode("option");
        props.onSelect(opt.id);
      }
      return;
    }
    if (e.key.length === 1 && num === props.options.length + 1) {
      e.preventDefault();
      setMode("custom");
      customInput?.focus();
      return;
    }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && props.options.length > 0) {
      e.preventDefault();
      const idx = props.options.findIndex((o) => o.id === props.selectedId);
      const next =
        props.options[
          (idx < 0 ? 0 : idx + (e.key === "ArrowDown" ? 1 : -1) + props.options.length) %
            props.options.length
        ];
      if (next) {
        setMode("option");
        props.onSelect(next.id);
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      props.onDecline();
    }
  };

  return (
    <section
      data-slot="decision-card"
      data-visualization=""
      aria-label={props.question}
      onKeyDown={handleKeyDown}
      class={cn(
        "w-full rounded-xl border border-border/60 bg-card shadow-sm text-foreground shadow-sm",
        props.class,
      )}
    >
      <div class="flex flex-wrap items-start justify-between gap-2 px-3.5 pt-3 pb-2">
        <div class="min-w-0 space-y-0.5">
          <Show when={props.kicker}>
            <p class="text-ui-sm font-medium text-muted-foreground">{props.kicker}</p>
          </Show>
          <h3 class="text-ui font-medium text-foreground break-words">{props.question}</h3>
          <Show when={props.context}>
            <p class="text-ui-sm text-muted-foreground break-words">{props.context}</p>
          </Show>
        </div>
        <Show when={!props.decision && activeOption()?.preview && mode() === "option"}>
          <Button
            size="sm"
            variant="outline"
            type="button"
            aria-expanded={showPreview() ? "true" : "false"}
            onClick={() => setShowPreview((v) => !v)}
            class="shrink-0"
          >
            {showPreview() ? props.labels.previewHide : props.labels.previewShow}
          </Button>
        </Show>
      </div>

      <Show
        when={!resolvedView()}
        fallback={
          <div class="mx-3.5 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted px-3 py-2">
            <div class="flex min-w-0 flex-wrap items-center gap-2 text-ui-sm">
              <span class={`font-medium ${resolvedView()?.tone ?? "text-foreground"}`}>
                {resolvedView()?.symbol} {resolvedView()?.status}
              </span>
              <Show when={resolvedView()?.detail}>
                <span class="text-foreground break-words">{resolvedView()?.detail}</span>
              </Show>
            </div>
            <Show when={props.onReset}>
              <Button
                size="sm"
                variant="ghost"
                type="button"
                onClick={() => props.onReset?.()}
                class="shrink-0"
              >
                {props.labels.changeAction}
              </Button>
            </Show>
          </div>
        }
      >
        <div role="radiogroup" aria-label={props.labels.optionsAriaLabel} class="space-y-1 px-3.5">
          <For each={props.options}>
            {(opt, index) => {
              const isSelected = () => mode() === "option" && props.selectedId === opt.id;
              return (
                <button
                  type="button"
                  role="radio"
                  aria-checked={isSelected() ? "true" : "false"}
                  disabled={props.disabled}
                  onClick={() => {
                    setMode("option");
                    props.onSelect(opt.id);
                  }}
                  class={`flex w-full items-start gap-2.5 rounded-lg border px-2.5 py-2 text-left outline-none focus-key:underline transition-colors motion-reduce:transition-none cursor-pointer disabled:opacity-50 ${
                    isSelected()
                      ? "border-border bg-muted"
                      : "border-transparent bg-card hover:bg-muted"
                  }`}
                >
                  <span
                    class={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-lg text-ui-sm font-medium tabular-nums ${
                      isSelected()
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {index() + 1}
                  </span>
                  <span class="min-w-0 flex-1 space-y-0.5">
                    <span class="flex flex-wrap items-center gap-1.5">
                      <span class="text-ui font-medium text-foreground break-words">
                        {opt.label}
                      </span>
                      <Show when={opt.recommended}>
                        <span class="rounded-lg bg-primary px-1.5 py-0.5 text-ui-sm text-primary-foreground">
                          {props.labels.recommended}
                        </span>
                      </Show>
                      <Show when={opt.risk === "high" || opt.risk === "medium"}>
                        <span
                          class={`text-ui-sm font-medium ${opt.risk === "high" ? "text-destructive-text" : "text-muted-foreground"}`}
                        >
                          {opt.risk === "high"
                            ? `▲ ${props.labels.riskHigh}`
                            : `● ${props.labels.riskMedium}`}
                        </span>
                      </Show>
                    </span>
                    <Show when={opt.description}>
                      <span class="block text-ui-sm text-muted-foreground break-words">
                        {opt.description}
                      </span>
                    </Show>
                  </span>
                </button>
              );
            }}
          </For>

          <label
            class={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2 ${mode() === "custom" ? "border-border bg-muted" : "border-transparent bg-card"}`}
          >
            <span
              class={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-lg text-ui-sm font-medium tabular-nums ${
                mode() === "custom"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {props.options.length + 1}
            </span>
            <Input
              size="sm"
              ref={(el) => {
                customInput = el;
              }}
              type="text"
              value={props.customText ?? ""}
              disabled={props.disabled}
              aria-label={props.labels.customRowLabel}
              placeholder={props.labels.customPlaceholder}
              onFocus={() => setMode("custom")}
              onInput={(e) => {
                setMode("custom");
                props.onCustomChange(e.currentTarget.value);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && trimmedCustom().length > 0) {
                  e.preventDefault();
                  props.onSubmitCustom(trimmedCustom());
                }
              }}
              class="w-full min-w-0"
            />
          </label>
        </div>

        <Show when={mode() === "option" && showPreview() && activeOption()?.preview}>
          <div class="mx-3.5 mt-2 rounded-lg border border-border bg-muted p-2.5">
            <Show when={activeOption()?.previewLabel}>
              <p class="mb-1 text-ui-sm font-medium text-muted-foreground">
                {activeOption()?.previewLabel}
              </p>
            </Show>
            <pre class="overflow-x-auto whitespace-pre-wrap break-words font-mono text-ui-sm text-foreground">
              {activeOption()?.preview}
            </pre>
          </div>
        </Show>

        <div class="mt-2.5 flex flex-wrap items-center justify-end gap-2 border-t border-border px-3.5 py-2.5">
          <Button
            size="sm"
            variant="outline"
            type="button"
            disabled={props.disabled}
            onClick={() => props.onDecline()}
            class="text-destructive-text"
          >
            {props.labels.decline}
          </Button>
          <Button
            size="sm"
            variant="default"
            type="button"
            disabled={!canSubmit()}
            onClick={submitPrimary}
          >
            {isCustomSubmit() ? props.labels.sendCustom : props.labels.approve}
          </Button>
        </div>
      </Show>
    </section>
  );
}
