import { ColorArea as KColorArea } from "@kobalte/core/color-area";
import { ColorSlider as KColorSlider } from "@kobalte/core/color-slider";
import { parseColor, tryParseColor, type Color } from "@kobalte/core/colors";
import { Popover as KPopover } from "@kobalte/core/popover";
import type { JSX } from "@solidjs/web";
import { For, Show, createSignal } from "solid-js";
import { createOverlayState } from "../lib/presence";
import { cn, composing } from "../lib/utils";
import { pickerPopoverClass } from "../lib/picker";
import { useField, useFieldControl } from "./field";
import { useLabels } from "./locale-provider";
import type { UiMessages } from "./locale-provider";

/*
 * ColorPicker: a raised chip showing the colour that opens a panel with a saturation × brightness
 * area, a hue slider, an optional opacity slider, a hex field and preset swatches.
 * ColorPickerPanel is the same panel inline, without the chip.
 *
 * Values are lowercase hex: "#0e7490", or "#0e7490cc" with `alpha` below 100%.
 */

export type ColorPreset = string | { value: string; label: string };

type PanelProps = {
  value?: string;
  defaultValue?: string;
  /** Called on every change, while dragging too. */
  onChange?: (hex: string) => void;
  /** Called once a drag or an edit ends. */
  onChangeEnd?: (hex: string) => void;
  /** Adds the opacity slider; without it, opacity in a value is dropped. */
  alpha?: boolean;
  /** Swatches under the sliders. A label is read out and shown as the tooltip. */
  presets?: ColorPreset[];
  disabled?: boolean;
  labels?: Partial<UiMessages["colorPicker"]>;
};

export type ColorPickerPanelProps = PanelProps & { class?: string; "aria-label"?: string };

export type ColorPickerProps = PanelProps & {
  /** What the colour is for; names the chip ("Brand colour: #0E7490") and the panel. Default "Colour". */
  label?: string;
  /** The hex next to the swatch. Off: a square swatch button. Default true. */
  showValue?: boolean;
  size?: "sm" | "default";
  defaultOpen?: boolean;
  /** Submits the hex through a hidden input. */
  name?: string;
  /** Shows the presets in a row beside the chip instead of in the panel. */
  inlinePresets?: boolean;
  class?: string;
};

// Server and first-render default; set `value` or `defaultValue` for your own.
const FALLBACK = "#171717";

const toHex = (c: Color, alpha: boolean) => {
  const hex = c.toString("hex").toLowerCase();
  const a = c.getChannelValue("alpha");
  return alpha && a < 1 ? hex + Math.round(a * 255).toString(16).padStart(2, "0") : hex;
};

const parse = (s: string | undefined, alpha: boolean): Color | null => {
  if (!s) return null;
  const c = tryParseColor(s.startsWith("#") || /^(rgb|hsl|hsb)/.test(s) ? s : `#${s}`);
  if (!c) return null;
  const hsb = c.toFormat("hsba");
  return alpha ? hsb : hsb.withChannelValue("alpha", 1);
};

const presetValue = (p: ColorPreset) => (typeof p === "string" ? p : p.value);
const presetLabel = (p: ColorPreset) => (typeof p === "string" ? p.toUpperCase() : p.label);

/** A checkerboard from the foreground token, so transparency shows. */
const checker =
  "[--checker:color-mix(in_oklab,var(--color-foreground)_12%,transparent)] bg-[conic-gradient(var(--checker)_25%,transparent_0_50%,var(--checker)_0_75%,transparent_0)] bg-size-[8px_8px]";

function useColorState(props: PanelProps) {
  // Derived from the value (or the default), so a pending async value suspends instead of being
  // read at mount. A new value that maps to the same hex keeps the hue (greys have no hue).
  const [inner, setInner] = createSignal<Color>((prev?: Color) => {
    const next = parse(props.value ?? props.defaultValue, !!props.alpha) ?? prev ?? parseColor(FALLBACK).toFormat("hsba");
    return prev && toHex(prev, !!props.alpha) === toHex(next, !!props.alpha) ? prev : next;
  });
  const hex = () => toHex(inner(), !!props.alpha);
  const set = (c: Color) => {
    const next = props.alpha ? c.toFormat("hsba") : c.toFormat("hsba").withChannelValue("alpha", 1);
    setInner(next);
    props.onChange?.(toHex(next, !!props.alpha));
  };
  const end = () => props.onChangeEnd?.(hex());
  return { color: inner, hex, set, end };
}

function Panel(props: PanelProps & { state: ReturnType<typeof useColorState>; hidePresets?: boolean; class?: string; "aria-label"?: string }) {
  const labels = useLabels("colorPicker", () => props.labels);
  const s = props.state;
  const [draft, setDraft] = createSignal<string | null>(null);
  const commitDraft = () => {
    const d = draft();
    if (d === null) return;
    const c = parse(d.trim(), !!props.alpha);
    if (c) {
      s.set(c);
      s.end();
    }
    setDraft(null);
  };
  const thumb =
    "block size-4 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_1px_3px_rgb(0_0_0/0.3)] outline-none focus-key-within:border-focus";
  const track = "relative h-3 w-full rounded-full shadow-well";
  return (
    <div role="group" aria-label={props["aria-label"]} data-slot="color-picker-panel" class={cn("flex w-60 flex-col gap-3", props.class)}>
      <KColorArea
        value={s.color()}
        onChange={s.set}
        onChangeEnd={s.end}
        colorSpace="hsb"
        xChannel="saturation"
        yChannel="brightness"
        disabled={props.disabled}
        class="relative"
        aria-label={labels().area}
      >
        <KColorArea.Background class="relative h-36 w-full touch-none rounded-lg shadow-well data-disabled:opacity-50">
          <KColorArea.Thumb class={thumb}>
            <KColorArea.HiddenInputX />
            <KColorArea.HiddenInputY />
          </KColorArea.Thumb>
        </KColorArea.Background>
      </KColorArea>
      <KColorSlider value={s.color()} onChange={s.set} onChangeEnd={s.end} channel="hue" colorSpace="hsb" disabled={props.disabled} aria-label={labels().hue}>
        <KColorSlider.Track class={track}>
          <KColorSlider.Thumb class={cn(thumb, "top-1/2 -translate-y-1/2")}>
            <KColorSlider.Input />
          </KColorSlider.Thumb>
        </KColorSlider.Track>
      </KColorSlider>
      <Show when={props.alpha}>
        <KColorSlider value={s.color()} onChange={s.set} onChangeEnd={s.end} channel="alpha" colorSpace="hsb" disabled={props.disabled} aria-label={labels().alpha}>
          <div class={cn("relative rounded-full", checker)}>
            <KColorSlider.Track class={track}>
              <KColorSlider.Thumb class={cn(thumb, "top-1/2 -translate-y-1/2")}>
                <KColorSlider.Input />
              </KColorSlider.Thumb>
            </KColorSlider.Track>
          </div>
        </KColorSlider>
      </Show>
      <div class="flex items-center gap-2">
        <span aria-hidden="true" class={cn("relative size-8 shrink-0 overflow-hidden rounded-lg shadow-well", checker)}>
          <span class="absolute inset-0" style={{ background: s.color().toString("css") }} />
        </span>
        <div class="flex h-8 min-w-0 flex-1 items-center gap-1 rounded-lg bg-background ps-2.5 pe-2 shadow-well focus-key-within:focus-border dark:bg-input/32">
          <span aria-hidden="true" class="text-ui text-muted-foreground">
            #
          </span>
          <input
            data-slot="color-picker-hex"
            aria-label={labels().hex}
            spellcheck="false"
            autocomplete="off"
            disabled={props.disabled}
            maxlength={props.alpha ? 8 : 6}
            value={draft() ?? s.hex().slice(1).toUpperCase()}
            onInput={(e) => void setDraft(e.currentTarget.value)}
            onBlur={commitDraft}
            onKeyDown={(e) => {
              if (composing(e)) return;
              if (e.key === "Enter") commitDraft();
              if (e.key === "Escape" && draft() !== null) {
                e.stopPropagation();
                setDraft(null);
              }
            }}
            class="h-full min-w-0 flex-1 bg-transparent font-mono text-ui uppercase tabular-nums outline-none"
          />
          <Show when={props.alpha}>
            <span class="text-ui-sm text-muted-foreground tabular-nums">{Math.round(s.color().getChannelValue("alpha") * 100)}%</span>
          </Show>
        </div>
      </div>
      <Show when={props.presets?.length && !props.hidePresets}>
        <Swatches presets={props.presets!} state={s} alpha={props.alpha} disabled={props.disabled} label={labels().presets} />
      </Show>
    </div>
  );
}

/** The preset swatches: in the panel, or in a row beside the chip (`inlinePresets`). */
function Swatches(props: {
  presets: ColorPreset[];
  state: ReturnType<typeof useColorState>;
  alpha?: boolean;
  disabled?: boolean;
  label?: string;
  inline?: boolean;
}) {
  const s = props.state;
  return (
    <div
      role="group"
      data-slot="color-picker-presets"
      aria-label={props.label ?? "Presets"}
      class={cn("flex gap-1.5", props.inline ? "items-center" : "flex-wrap")}
    >
      <For each={props.presets}>
        {(p) => {
          const active = () => parse(presetValue(p), !!props.alpha) && toHex(parse(presetValue(p), !!props.alpha)!, !!props.alpha) === s.hex();
          return (
            <button
              type="button"
              title={presetLabel(p)}
              aria-label={presetLabel(p)}
              aria-pressed={active() ? "true" : "false"}
              disabled={props.disabled}
              onClick={() => {
                const c = parse(presetValue(p), !!props.alpha);
                if (c) {
                  s.set(c);
                  s.end();
                }
              }}
              class={cn(
                "relative size-6 cursor-pointer overflow-hidden rounded-full outline-none ring-offset-2 transition-[box-shadow] duration-instant after:absolute after:inset-0 after:rounded-full after:ring-1 after:ring-foreground/10 after:ring-inset focus-key:after:focus-border disabled:cursor-default disabled:opacity-64 aria-pressed:ring-2 aria-pressed:ring-foreground/30",
                props.inline ? "ring-offset-background" : "ring-offset-popover",
                checker,
              )}
            >
              <span class="absolute inset-0" style={{ background: presetValue(p) }} />
            </button>
          );
        }}
      </For>
    </div>
  );
}

/** The panel inline, without the chip and popover. */
export function ColorPickerPanel(props: ColorPickerPanelProps) {
  const labels = useLabels("colorPicker");
  const state = useColorState(props);
  return <Panel {...props} state={state} aria-label={props["aria-label"] ?? labels().colour} />;
}

export function ColorPicker(props: ColorPickerProps) {
  const labels = useLabels("colorPicker", () => props.labels);
  const field = useField();
  const control = useFieldControl();
  const state = useColorState(props);
  const label = () => props.label ?? labels().colour;
  const opacity = () => {
    const a = state.color().getChannelValue("alpha");
    return a < 1 ? `, ${labels().opacity(Math.round(a * 100))}` : "";
  };
  const small = () => props.size === "sm";
  const swatch: JSX.Element = (
    <span aria-hidden="true" class={cn("relative shrink-0 overflow-hidden rounded-md shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--color-foreground)_12%,transparent)]", small() ? "size-5" : "size-6", checker)}>
      <span class="absolute inset-0" style={{ background: state.color().toString("css") }} />
    </span>
  );
  const overlay = createOverlayState({ defaultOpen: props.defaultOpen });
  const picker = (
    <KPopover open={overlay.open()} onOpenChange={overlay.setOpen} forceMount={overlay.forceMount()} gutter={8} placement="bottom-start">
      <KPopover.Trigger
        data-slot="color-picker-trigger"
        id={control.id}
        aria-describedby={control["aria-describedby"]}
        aria-label={`${label()}: ${state.hex().toUpperCase()}${opacity()}`}
        disabled={props.disabled || field?.disabled()}
        class={cn(
          "inline-flex cursor-pointer items-center gap-2 rounded-lg bg-card text-ui font-medium text-secondary-foreground shadow-raised outline-none transition-[box-shadow,background-color] duration-instant hover:shadow-raised-hover focus-key:focus-border disabled:pointer-events-none disabled:opacity-64 data-expanded:shadow-raised-hover",
          small() ? "h-7 p-1" : "h-8 p-1",
          props.showValue !== false && (small() ? "pe-2.5" : "pe-3"),
          props.class,
        )}
      >
        {swatch}
        <Show when={props.showValue !== false}>
          <span class="font-mono text-ui-sm uppercase tabular-nums">{state.hex()}</span>
        </Show>
      </KPopover.Trigger>
      <Show when={props.name}>
        <input type="hidden" name={props.name} value={state.hex()} />
      </Show>
      <KPopover.Portal>
        <KPopover.Content data-slot="color-picker-content" class={cn(pickerPopoverClass, "p-3")}>
          <Panel {...props} state={state} hidePresets={props.inlinePresets} aria-label={label()} />
        </KPopover.Content>
      </KPopover.Portal>
    </KPopover>
  );
  return (
    <Show when={props.inlinePresets && props.presets?.length} fallback={picker}>
      <div data-slot="color-picker" class="inline-flex flex-wrap items-center gap-3">
        {picker}
        <Swatches
          presets={props.presets!}
          state={state}
          alpha={props.alpha}
          disabled={props.disabled || field?.disabled()}
          label={props.labels?.presets ?? labels().presetsFor(label())}
          inline
        />
      </div>
    </Show>
  );
}
