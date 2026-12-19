import type { JSX } from "@solidjs/web";
import { For, createMemo, createSignal, createUniqueId, omit } from "solid-js";
import { CheckIcon, CopyIcon, DownloadIcon, RefreshIcon } from "../icons";
import { cn } from "../lib/utils";
import { Button } from "./button";
import {
  GeneratedAvatar,
  GeneratedAvatarImage,
  createGeneratedAvatar,
  getAvatarBackdrops,
  getAvatarExpressions,
  getAvatarSilhouettes,
  getAvatarTones,
  resolveAvatarTraits,
  type AvatarBackdrop,
  type AvatarExpression,
  type AvatarSilhouette,
  type AvatarTone,
} from "./generated-avatar";
import { Input, inputVariants } from "./input";
import { SegmentedControl } from "./segmented-control";
import { useLabels } from "./locale-provider";

/*
 * A playground for generated avatars: a seed field with shuffle, backdrop, silhouette, expression,
 * tone and hue pickers, a strip of seed variations, and SVG download / code copy.
 *
 * shortcut: the pickers are native <select> and range inputs, so the item doesn't depend on Select
 * and Slider; swap them in once those components are in the registry.
 */

export type AvatarGeneratorState = {
  seed: string;
  silhouette?: AvatarSilhouette;
  expression: AvatarExpression;
  tone?: AvatarTone;
  hue?: number;
  background: AvatarBackdrop;
};

const FROM_SEED = "__seed";
const VARIATIONS = 6;

function randomSeed() {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return bytes[0]!.toString(36).slice(0, 6);
}

/** JSX for the current avatar, for the Copy code button. */
function toJsx(s: AvatarGeneratorState) {
  const attrs = [`seed="${s.seed.replace(/"/g, "&quot;")}"`];
  if (s.silhouette) attrs.push(`silhouette="${s.silhouette}"`);
  if (s.expression !== "idle") attrs.push(`expression="${s.expression}"`);
  if (s.tone) attrs.push(`tone="${s.tone}"`);
  if (s.hue !== undefined) attrs.push(`hue={${s.hue}}`);
  if (s.background !== "none") attrs.push(`background="${s.background}"`);
  return `<GeneratedAvatar ${attrs.join(" ")} />`;
}

export type AvatarGeneratorProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> & {
  defaultSeed?: string;
  defaultBackground?: AvatarBackdrop;
  /** `default`: two-layer card frame; `ghost`: transparent and borderless. */
  variant?: "default" | "ghost";
  /** Called with the seed and overrides whenever they change; store it to draw the same avatar again. */
  onValueChange?: (state: AvatarGeneratorState) => void;
};

const selectClass = cn(inputVariants({ size: "sm" }), "cursor-pointer appearance-auto pe-1");

export function AvatarGenerator(props: AvatarGeneratorProps) {
  const labels = useLabels("avatarGenerator");
  const rest = omit(props, "class", "defaultSeed", "defaultBackground", "variant", "onValueChange");
  const ghost = () => props.variant === "ghost";
  const [state, setState] = createSignal<AvatarGeneratorState>({
    seed: props.defaultSeed ?? "ashlar",
    expression: "idle",
    background: props.defaultBackground ?? "none",
  });
  const [copied, setCopied] = createSignal(false);
  const id = createUniqueId();

  const update = (patch: Partial<AvatarGeneratorState>) => {
    const next = { ...state(), ...patch };
    setState(next);
    props.onValueChange?.(next);
  };
  const reseed = (seed: string) => update({ seed, silhouette: undefined, tone: undefined, hue: undefined });
  const resolved = createMemo(() => resolveAvatarTraits(state()));
  const label = <T extends string>(items: { value: T; label: string }[], value: T) => items.find((i) => i.value === value)?.label ?? value;

  const download = () => {
    const url = URL.createObjectURL(new Blob([createGeneratedAvatar(state()).toString(512)], { type: "image/svg+xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `avatar-${state().seed || "seed"}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toJsx(state()));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const Field = (p: { label: string; for?: string; children: JSX.Element }) => (
    <div class="grid min-w-0 grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-2 @2xs/avatar-generator-controls:flex @2xs/avatar-generator-controls:flex-col @2xs/avatar-generator-controls:items-stretch @2xs/avatar-generator-controls:gap-1.5">
      <label for={p.for} class="text-ui-sm text-muted-foreground">
        {p.label}
      </label>
      {p.children}
    </div>
  );

  return (
    <div
      data-slot="avatar-generator"
      data-variant={props.variant ?? "default"}
      class={cn(
        "@container/avatar-generator w-full max-w-2xl",
        ghost() ? "bg-transparent" : "frame-2xl frame-p-1 bg-muted shadow-raised dark:bg-background",
        props.class,
      )}
      {...rest}
    >
      <div
        class={cn(
          "grid gap-5 @xl/avatar-generator:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] @2xl/avatar-generator:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]",
          ghost() ? "bg-transparent" : "rounded-inner border border-border bg-card p-4 shadow-raised",
        )}
      >
        <div class="flex flex-col gap-3">
          <div
            data-slot="avatar-generator-preview"
            class={cn(
              "flex h-44 items-center justify-center rounded-xl @xl/avatar-generator:aspect-square @xl/avatar-generator:h-auto",
              ghost() ? "bg-transparent" : "bg-secondary",
            )}
          >
            <GeneratedAvatarImage {...state()} title={labels().avatarFor(state().seed)} class="size-38" />
          </div>
          <div class="flex items-center justify-center gap-2 @xl/avatar-generator:justify-between @xl/avatar-generator:gap-0" role="group" aria-label={labels().variations}>
            <For each={Array.from({ length: VARIATIONS }, (_, i) => `${state().seed}-${i + 1}`)}>
              {(seed) => (
                <button
                  type="button"
                  aria-label={labels().useSeed(seed)}
                  onClick={() => reseed(seed)}
                  class="cursor-pointer rounded-full outline-none transition-opacity duration-quick ease-ash hover:opacity-80 focus-key:focus-border"
                >
                  <GeneratedAvatar
                    seed={seed}
                    expression={state().expression}
                    background={state().background}
                    size="md"
                    variant={ghost() || state().background === "none" ? "ghost" : "default"}
                  />
                </button>
              )}
            </For>
          </div>
        </div>

        <div class="@container/avatar-generator-controls flex min-w-0 flex-col gap-4">
          <div class="flex flex-col gap-1.5">
            <label for={id} class="text-ui font-medium">
              {labels().seed}
            </label>
            <div class="flex gap-2">
              <Input
                id={id}
                value={state().seed}
                spellcheck={false}
                autocomplete="off"
                placeholder={labels().seedPlaceholder}
                onInput={(e) => update({ seed: e.currentTarget.value })}
              />
              <Button variant="secondary" onClick={() => reseed(randomSeed())} aria-label={labels().shuffleSeed}>
                <RefreshIcon data-icon="inline-start" />
                {labels().shuffle}
              </Button>
            </div>
            <p class="text-ui-sm text-pretty text-muted-foreground">{labels().seedHint}</p>
          </div>

          <div class="flex flex-col gap-1.5">
            <span class="text-ui font-medium">{labels().backdrop}</span>
            <SegmentedControl
              block
              size="sm"
              ariaLabel={labels().backdrop}
              value={state().background}
              options={getAvatarBackdrops()}
              onChange={(background) => update({ background })}
            />
          </div>

          <div class="grid gap-2 @2xs/avatar-generator-controls:grid-cols-2 @2xs/avatar-generator-controls:gap-y-3">
            <Field label={labels().silhouette} for={`${id}-silhouette`}>
              <select
                id={`${id}-silhouette`}
                class={selectClass}
                value={state().silhouette ?? FROM_SEED}
                onChange={(e) => update({ silhouette: e.currentTarget.value === FROM_SEED ? undefined : (e.currentTarget.value as AvatarSilhouette) })}
              >
                <option value={FROM_SEED}>Seed: {label(getAvatarSilhouettes(), resolved().silhouette)}</option>
                <For each={getAvatarSilhouettes()}>{(item) => <option value={item.value}>{item.label}</option>}</For>
              </select>
            </Field>
            <Field label={labels().expression} for={`${id}-expression`}>
              <select
                id={`${id}-expression`}
                class={selectClass}
                value={state().expression}
                onChange={(e) => update({ expression: e.currentTarget.value as AvatarExpression })}
              >
                <For each={getAvatarExpressions()}>{(item) => <option value={item.value}>{item.label}</option>}</For>
              </select>
            </Field>
            <Field label={labels().tone} for={`${id}-tone`}>
              <select
                id={`${id}-tone`}
                class={selectClass}
                value={state().tone ?? FROM_SEED}
                onChange={(e) => update({ tone: e.currentTarget.value === FROM_SEED ? undefined : (e.currentTarget.value as AvatarTone) })}
              >
                <option value={FROM_SEED}>Seed: {label(getAvatarTones(), resolved().tone)}</option>
                <For each={getAvatarTones()}>{(item) => <option value={item.value}>{item.label}</option>}</For>
              </select>
            </Field>
            <Field label={labels().hue} for={`${id}-hue`}>
              <div class="flex h-7 min-w-0 items-center gap-2">
                <input
                  id={`${id}-hue`}
                  type="range"
                  min={0}
                  max={360}
                  step={1}
                  value={state().hue ?? resolved().hue}
                  onInput={(e) => update({ hue: e.currentTarget.valueAsNumber })}
                  class="min-w-0 flex-1 cursor-pointer rounded-sm accent-foreground focus-key:focus-border"
                />
                <span class="w-8 shrink-0 text-end text-ui-xs text-muted-foreground tabular-nums">{resolved().hue}°</span>
                <Button variant="ghost" size="icon-xs" disabled={state().hue === undefined} onClick={() => update({ hue: undefined })} aria-label={labels().resetHue}>
                  <RefreshIcon />
                </Button>
              </div>
            </Field>
          </div>

          <div class="mt-auto flex flex-wrap justify-end gap-2 pt-1">
            <Button variant="secondary" onClick={download} class="grow @sm/avatar-generator-controls:grow-0">
              <DownloadIcon data-icon="inline-start" />
              {labels().download}
            </Button>
            <Button onClick={copy} aria-live="polite" class="grow @sm/avatar-generator-controls:grow-0">
              <span class="relative inline-grid shrink-0 place-items-center *:col-start-1 *:row-start-1 *:transition-[opacity,scale,filter] *:duration-standard *:ease-ash">
                <CheckIcon class={!copied() ? "opacity-0 motion-safe:scale-25 motion-safe:blur-xs" : undefined} />
                <CopyIcon class={copied() ? "opacity-0 motion-safe:scale-25 motion-safe:blur-xs" : undefined} />
              </span>
              {copied() ? labels().copied : labels().copy}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
