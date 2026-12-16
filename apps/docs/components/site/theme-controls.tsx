import { Button } from "@ashlar-ui/ui/components/button";
import { createSignal, For, onSettled } from "solid-js";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { ACCENTS, isCustom, applyAccent, applyTheme, storedAccent, storedTheme, onThemeChange, type Accent, type ThemeMode } from "@/lib/theme";
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "@ashlar-ui/ui/icons";
import { tOf, useSiteLocale, type Locale } from "@/lib/i18n";

/** Header theme switch: light / dark / system. */
export function ThemeSwitch(props: { class?: string; locale?: Locale }) {
  const siteLocale = useSiteLocale();
  const t = tOf(() => props.locale ?? siteLocale());
  const [mode, setMode] = createSignal<ThemeMode>("system");
  onSettled(() => {
    const sync = () => setMode(storedTheme());
    sync();
    return onThemeChange(sync);
  });
  return (
    <SegmentedControl
      ariaLabel={t.theme}
      size="sm"
      class={props.class}
      value={mode()}
      onChange={(m) => {
        setMode(m);
        applyTheme(m);
      }}
      options={[
        { value: "light", ariaLabel: t.light, label: <SunIcon class="size-3.5" /> },
        { value: "dark", ariaLabel: t.dark, label: <MoonIcon class="size-3.5" /> },
        { value: "system", ariaLabel: t.system, label: <MonitorIcon class="size-3.5" /> },
      ]}
    />
  );
}

/** Accent presets as a row of swatches (a radio group). */
export function AccentPicker(props: { class?: string; size?: "sm" | "lg" | "palette"; locale?: Locale; onPreview?: (a?: Accent) => void; onPick?: () => void }) {
  const siteLocale = useSiteLocale();
  const t = tOf(() => props.locale ?? siteLocale());
  let group!: HTMLDivElement;
  const [accent, setAccent] = createSignal<Accent>("neutral");
  onSettled(() => {
    const sync = () => setAccent(storedAccent());
    sync();
    // The popover normally focuses the first button. Start on the saved selection instead.
    if (props.size === "palette") {
      const current = storedAccent();
      const i = isCustom(current) ? 0 : ACCENTS.indexOf(current);
      group.querySelectorAll("button")[i]?.focus({ preventScroll: true });
    }
    return onThemeChange(sync);
  });
  const pick = (a: Accent) => {
    props.onPreview?.();
    props.onPick?.();
    if (a === accent()) return;
    setAccent(a);
    applyAccent(a);
  };
  function onKeyDown(e: KeyboardEvent) {
    const current = accent();
    const i = isCustom(current) ? -1 : ACCENTS.indexOf(current);
    const n = ACCENTS.length;
    const to =
      e.key === "Home" ? 0 :
      e.key === "End" ? n - 1 :
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (i + 1) % n
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (Math.max(0, i) - 1 + n) % n
          : -1;
    if (to < 0) return;
    e.preventDefault();
    pick(ACCENTS[to]!);
    (e.currentTarget as HTMLElement).querySelectorAll("button")[to]?.focus();
  }
  return (
    <div ref={group} role="radiogroup" aria-label={t.accent} onKeyDown={onKeyDown} class={cn("flex items-center gap-1", props.size === "palette" && "min-w-0 flex-1 gap-1.5", props.class)}>
      <For each={ACCENTS}>
        {(a) => {
          const on = () => accent() === a;
          return (
            <Button variant="ghost" size="icon"
              role="radio"
              data-focus="self"
              aria-checked={on() ? "true" : "false"}
              aria-label={t.accents[a] ?? a}
              title={props.onPreview ? undefined : t.accents[a] ?? a}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") props.onPreview?.(a); }}
              onPointerLeave={() => props.onPreview?.()}
              tabindex={on() || (isCustom(accent()) && a === "neutral") ? 0 : -1}
              onClick={() => pick(a)}
              class={cn(
                "grid place-items-center rounded-full p-0",
                props.size === "palette" ? "accent-sample h-11 min-w-0 flex-1 rounded-lg [--focus-border-solid:var(--popover)] focus-key:[&>span]:focus-border-solid" :
                  [props.size === "lg" ? "size-8" : "size-6", on() ? "shadow-[inset_0_0_0_1.5px_var(--foreground)]" : "hover:bg-fill-hover", "focus-key:bg-focus-highlight"],
              )}
            >
              {props.size === "palette" ? (
                <span data-accent={a} class="relative grid size-full place-items-center overflow-hidden rounded-lg bg-primary text-primary-foreground">
                  <CheckIcon weight="bold" class={cn("size-4 transition-opacity", !on() && "opacity-0")} />
                </span>
              ) : (
                <span data-accent={a} class={cn("rounded-full bg-primary", props.size === "lg" ? "size-5" : "size-3.5")} />
              )}
            </Button>
          );
        }}
      </For>
    </div>
  );
}
