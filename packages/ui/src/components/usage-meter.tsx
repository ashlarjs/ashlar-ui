import { Meter as KMeter } from "@kobalte/core/meter";
import type { JSX } from "@solidjs/web";
import { Show, createMemo, omit } from "solid-js";
import { cn, type KobalteAttrs } from "../lib/utils";
import { useFormatLocale } from "./locale-provider";

/*
 * How much of a quota is used: label, "used / limit" and a bar that turns warning, then
 * destructive, as it fills. Built on Kobalte's Meter (role="meter", value text for screen readers).
 *
 *   <UsageMeter label="Agent runs" value={8420} max={10000} unit="runs" />
 */

export type UsageMeterProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "children" | "role" | "tabindex" | "aria-valuenow" | "aria-valuemin" | "aria-valuemax" | "aria-valuetext" | "aria-labelledby">> & {
  label: JSX.Element;
  value: number;
  min?: number;
  max?: number;
  /** Line under the bar, e.g. "Resets on Nov 1". */
  description?: JSX.Element;
  /** Appended to the numbers ("GB", "seats"). */
  unit?: string;
  /** Share (0–1) where the bar turns warning. Default 0.75. */
  warnAt?: number;
  /** Share (0–1) where the bar turns destructive. Default 0.9. */
  dangerAt?: number;
  /** BCP 47 locale for the numbers. Defaults to the LocaleProvider's, else en-US until mounted, then the browser's. */
  locale?: string;
  /** Number format for the readout. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Show "used / max" (default), the percentage, or nothing. */
  readout?: "value" | "percent" | "none";
};

export function UsageMeter(props: UsageMeterProps) {
  const rest = omit(props, "class", "label", "value", "min", "max", "description", "unit", "warnAt", "dangerAt", "locale", "formatOptions", "readout");
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const share = () => (max() > min() ? Math.min(1, Math.max(0, (props.value - min()) / (max() - min()))) : 0);
  const level = () => (share() >= (props.dangerAt ?? 0.9) ? "danger" : share() >= (props.warnAt ?? 0.75) ? "warn" : "ok");
  const locale = useFormatLocale(() => props.locale);
  const nf = createMemo(() => new Intl.NumberFormat(locale(), props.formatOptions));
  const unit = () => (props.unit ? ` ${props.unit}` : "");
  const text = () =>
    props.readout === "percent" ? `${Math.round(share() * 100)}%` : `${nf().format(props.value)} / ${nf().format(max())}${unit()}`;
  return (
    <KMeter
      data-slot="usage-meter"
      data-level={level()}
      value={props.value}
      minValue={min()}
      maxValue={max()}
      getValueLabel={() => `${nf().format(props.value)} of ${nf().format(max())}${unit()}`}
      class={cn("group/usage flex w-full flex-col gap-2 text-ui", props.class)}
      {...rest}
    >
      <div class="flex items-baseline justify-between gap-3">
        <KMeter.Label class="min-w-0 truncate font-medium">{props.label}</KMeter.Label>
        <Show when={props.readout !== "none"}>
          <span aria-hidden="true" class="shrink-0 text-ui-sm text-muted-foreground tabular-nums group-data-[level=danger]/usage:text-destructive-text">
            {text()}
          </span>
        </Show>
      </div>
      <KMeter.Track class="relative h-1.5 w-full overflow-hidden rounded-full bg-muted shadow-well">
        <KMeter.Fill
          class={cn(
            "h-full w-(--kb-meter-fill-width) rounded-full transition-[width,background-color] duration-calm ease-ash motion-reduce:transition-none",
            level() === "danger" ? "bg-destructive" : level() === "warn" ? "bg-warning" : "bg-primary",
          )}
        />
      </KMeter.Track>
      <Show when={props.description}>
        <p class="text-ui-sm text-muted-foreground">{props.description}</p>
      </Show>
    </KMeter>
  );
}
