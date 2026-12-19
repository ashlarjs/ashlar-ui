import { Combobox as KCombobox, useComboboxContext } from "@kobalte/core/combobox";
import { Show, createMemo, createSignal, flush } from "solid-js";
import { useControlSize, type ControlSize } from "@ashlar-ui/core/control-size";
import { ClockIcon, ChevronsUpDownIcon } from "../icons";
import { createOverlayState } from "../lib/presence";
import { cn } from "../lib/utils";
import { VirtualListboxContext, shouldVirtualize, useVirtualListbox } from "../lib/virtual-listbox";
import { ComboboxItem, comboboxWellClass, wellButtonClass } from "./combobox";
import { useField, useFieldControl } from "./field";
import { listboxContentClass, listboxRowEstimate } from "./select";
import { useFormatLocale, useLabels } from "./locale-provider";

/*
 * TimePicker: an editable combobox for a time of day. The list offers times every `step`
 * minutes; any minute can be typed ("9", "930", "9:30 pm", "21.30"). Values are "HH:mm".
 * Typed text that isn't a time, or lies outside min / max, is put back when the field is left.
 */

export type TimePickerProps = {
  /** "HH:mm", 24 h; null shows the placeholder. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  /** Minutes between listed times, counted from min. Default 15. */
  step?: number;
  /** Earliest time, "HH:mm". */
  min?: string;
  /** Latest time, "HH:mm". Ignored when before min. */
  max?: string;
  /** 12 or 24 hour display. Default the locale's. */
  hourCycle?: 12 | 24;
  locale?: string;
  placeholder?: string;
  size?: ControlSize;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  /** Submits "HH:mm" through a hidden input. */
  name?: string;
  class?: string;
  "aria-label"?: string;
};

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};
const toHHMM = (mins: number) => `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

/** Reads "9", "930", "0930", "9:30", "9.30 pm", "21h30" and the locale's AM/PM words. */
export function parseTime(input: string, dayPeriods: { am: string; pm: string } = { am: "am", pm: "pm" }): string | null {
  // A day period may precede or follow the time. Reject other text instead of
  // silently turning any digits it contains into a time.
  const parts = input.trim().toLowerCase().match(/^(\D*?)(\d[\d:.h]*)(\D*)$/);
  if (!parts || (parts[1] && parts[3])) return null;
  const period = (parts[1] || parts[3] || "").trim();
  const pm = period === dayPeriods.pm.toLowerCase() || /^p\.?m?\.?$/.test(period);
  const am = period === dayPeriods.am.toLowerCase() || /^a\.?m?\.?$/.test(period);
  if (period && !pm && !am) return null;
  const digits = parts[2]!;
  let h: number;
  let m = 0;
  const sep = digits.match(/^(\d{1,2})[:.h](\d{1,2})?$/);
  if (sep) {
    h = Number(sep[1]);
    m = Number(sep[2] ?? 0);
  } else if (/^\d{1,4}$/.test(digits)) {
    if (digits.length <= 2) h = Number(digits);
    else {
      h = Number(digits.slice(0, -2));
      m = Number(digits.slice(-2));
    }
  } else return null;
  if ((am || pm) && (h < 1 || h > 12)) return null;
  if (pm && h < 12) h += 12;
  if (am && h === 12) h = 0;
  if (h > 23 || m > 59) return null;
  return toHHMM(h * 60 + m);
}

export function TimePicker(props: TimePickerProps) {
  const field = useField();
  const control = useFieldControl();
  const size = useControlSize(() => props.size);
  const locale = useFormatLocale(() => props.locale);
  const labels = useLabels("timePicker");
  const [inner, setInner] = createSignal<string | null>(() => props.value ?? props.defaultValue ?? null);
  const value = () => (props.value !== undefined ? props.value : inner());
  const set = (v: string | null) => {
    setInner(v);
    props.onChange?.(v);
  };

  const formatter = createMemo(
    () => new Intl.DateTimeFormat(locale(), { hour: "numeric", minute: "2-digit", ...(props.hourCycle ? { hour12: props.hourCycle === 12 } : {}) }),
  );
  const label = (hhmm: string) => {
    const mins = toMinutes(hhmm);
    return formatter().format(new Date(2000, 0, 1, Math.floor(mins / 60), mins % 60)).replace(/[  ]/g, " ");
  };
  const dayPeriods = createMemo(() => {
    const part = (h: number) => formatter().formatToParts(new Date(2000, 0, 1, h)).find((p) => p.type === "dayPeriod")?.value ?? "";
    return { am: part(9) || "am", pm: part(21) || "pm" };
  });
  const lo = () => (props.min ? toMinutes(props.min) : 0);
  const hi = () => {
    const h = props.max ? toMinutes(props.max) : 24 * 60 - 1;
    return h < lo() ? 24 * 60 - 1 : h;
  };
  const inRange = (hhmm: string) => toMinutes(hhmm) >= lo() && toMinutes(hhmm) <= hi();

  // The listed slots, plus a typed time that falls between them so it can be selected. A plain
  // function: Kobalte memoizes it, and an own memo would still be settling when Kobalte first reads.
  const options = () => {
    const step = Math.max(1, props.step ?? 15);
    const out: string[] = [];
    for (let t = lo(); t <= hi(); t += step) out.push(toHHMM(t));
    const v = value();
    if (v && !out.includes(v)) out.push(v), out.sort();
    return out;
  };

  let typed: string | undefined;
  const filter = (option: string, input: string) => {
    const q = input.trim().toLowerCase().replace(/\s+/g, "");
    if (!q) return true;
    const parsed = parseTime(input, dayPeriods());
    if (parsed) return option.slice(0, 2) === parsed.slice(0, 2);
    return label(option).toLowerCase().replace(/\s+/g, "").includes(q);
  };
  const s = () => size();
  const state = createOverlayState({});

  function TimeControl() {
    const combo = useComboboxContext();
    let navigating = false;

    // Keep the displayed text and the hidden select's filtered options in sync.
    const finish = (cancel = false) => {
      if (typed === undefined) return;
      const parsed = cancel ? null : parseTime(typed, dayPeriods());
      typed = undefined;
      if (parsed && inRange(parsed)) set(parsed);
      const chosen = value();
      combo.setInputValue(chosen ? label(chosen) : "");
    };

    return (
      <KCombobox.Control
        onFocusOut={(e: FocusEvent) => {
          if ((e.currentTarget as HTMLElement).contains(e.relatedTarget as Node | null)) return;
          combo.close();
          finish();
        }}
        class={cn(
          comboboxWellClass,
          "min-w-36",
          s() === "xs" ? "h-6 gap-1 frame-control-sm frame-inset-0.5 ps-2 pe-0.5" : s() === "sm" ? "h-7 gap-1.5 frame-control-md frame-inset-0.5 ps-2.5 pe-1" : s() === "lg" ? "h-9 gap-2 frame-control frame-inset-1 ps-3 pe-1" : "h-8 gap-1.5 frame-control frame-inset-1 ps-2.5 pe-1",
        )}
      >
        <ClockIcon size={s() === "xs" ? 14 : 16} class="shrink-0 text-muted-foreground" />
        <KCombobox.Input
          id={control.id}
          aria-describedby={control["aria-describedby"]}
          aria-label={props["aria-label"]}
          // Only what the person types: the primitive also rewrites the text when it closes.
          onInput={(e: InputEvent) => {
            navigating = false;
            typed = (e.currentTarget as HTMLInputElement).value;
          }}
          onKeyDown={(e: KeyboardEvent) => {
            if (e.isComposing || typed === undefined) return;
            if (e.key === "Escape") {
              finish(true);
            } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              navigating = true;
            } else if (e.key === "Enter" && !navigating) {
              // Opening the list can highlight the previous selection even after a paste.
              e.preventDefault();
              combo.close();
              flush();
              finish();
            } else if (e.key === "Tab") {
              finish();
            }
          }}
          class={cn("h-full min-w-0 flex-1 bg-transparent tabular-nums outline-none placeholder:text-muted-foreground/72", s() === "xs" ? "text-ui-xs" : s() === "lg" ? "text-ui-lg" : "text-ui")}
        />
        <KCombobox.Trigger aria-label={labels().showTimes} tabindex="-1" class={cn(wellButtonClass, s() === "xs" ? "size-5" : s() === "lg" ? "size-7" : "size-6")}>
          <ChevronsUpDownIcon size={s() === "xs" ? 14 : 16} />
        </KCombobox.Trigger>
      </KCombobox.Control>
    );
  }

  // Kobalte's Combobox reads its options (which carry the value) once, in its body. Mount it once
  // the value is there, so a pending async value suspends instead; the memo stays true after that.
  const ready = createMemo(() => (value(), true));

  // A one-minute step lists 1,440 times: past 100, only the rows in view render.
  const virtualized = createMemo(() => shouldVirtualize(undefined, options()));
  const itemComponent = (p: { item: { rawValue: string } }) => <ComboboxItem item={p.item}>{label(p.item.rawValue)}</ComboboxItem>;
  const virtual = { enabled: virtualized, item: (node: never) => itemComponent({ item: node }) };

  return (
    <Show when={ready()}>
      <VirtualListboxContext value={virtual}>
      <KCombobox<string>
        virtualized={virtualized()}
        open={state.open()}
        onOpenChange={state.setOpen}
        forceMount={state.forceMount()}
        data-slot="time-picker"
        options={options()}
        optionValue={(o: string) => o}
        optionTextValue={(o: string) => label(o)}
        optionLabel={(o: string) => label(o)}
        value={value()}
        onChange={(v: string | null) => {
          typed = undefined;
          set(v);
        }}
        defaultFilter={filter}
        placeholder={props.placeholder ?? label("09:00")}
        triggerMode="input"
        // We read typed times on blur ourselves before the field shows the chosen one again.
        noResetInputOnBlur
        gutter={6}
        sameWidth
        disabled={props.disabled || field?.disabled()}
        required={props.required || field?.required()}
        validationState={props.invalid || field?.invalid() ? "invalid" : undefined}
        name={props.name}
        itemComponent={itemComponent}
        class={cn("min-w-36", props.class)}
      >
        <TimeControl />
        <Show when={props.name}>
          <KCombobox.HiddenSelect />
        </Show>
        <KCombobox.Portal>
          <KCombobox.Content class={cn(listboxContentClass(s()), "origin-(--kb-combobox-content-transform-origin)")}>
            <TimeListbox size={s()} />
          </KCombobox.Content>
        </KCombobox.Portal>
      </KCombobox>
      </VirtualListboxContext>
    </Show>
  );
}

function TimeListbox(props: { size: ControlSize }) {
  const virtual = useVirtualListbox(() => listboxRowEstimate(props.size));
  return (
    <KCombobox.Listbox
      ref={virtual.ref}
      scrollToItem={virtual.scrollToItem}
      class="max-h-60 overflow-y-auto overscroll-contain p-1 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {virtual.children}
    </KCombobox.Listbox>
  );
}
