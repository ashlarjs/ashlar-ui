import { createSignal, For, onSettled } from "solid-js";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { ACCENTS, applyAccent, applyTheme, storedAccent, storedTheme, onThemeChange, type Accent, type ThemeMode } from "@/lib/theme";
import { MonitorIcon, MoonIcon, SunIcon } from "@ashlar-ui/ui/icons";
import { ui, type Locale } from "@/lib/i18n";

/** Swatch colour per accent preset; neutral shows the foreground ink. */
const SWATCH: Record<Accent, string> = {
  neutral: "bg-foreground",
  blue: "bg-[oklch(54.61%_0.2152_262.88)]",
  green: "bg-[oklch(54.5%_0.1191_162.48)]",
  orange: "bg-[oklch(64.6%_0.1988_41.12)]",
  rose: "bg-[oklch(58.6%_0.2352_17.59)]",
  violet: "bg-[oklch(55.8%_0.288_302.32)]",
};

/** Header theme switch: light / dark / system. */
export function ThemeSwitch(props: { class?: string; locale?: Locale }) {
  const t = ui(props.locale ?? "en");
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
export function AccentPicker(props: { class?: string; size?: "sm" | "lg"; locale?: Locale }) {
  const t = ui(props.locale ?? "en");
  const [accent, setAccent] = createSignal<Accent>("neutral");
  onSettled(() => {
    const sync = () => setAccent(storedAccent());
    sync();
    return onThemeChange(sync);
  });
  const pick = (a: Accent) => {
    setAccent(a);
    applyAccent(a);
  };
  function onKeyDown(e: KeyboardEvent) {
    const i = ACCENTS.indexOf(accent());
    const n = ACCENTS.length;
    const to =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (i + 1) % n
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (i - 1 + n) % n
          : -1;
    if (to < 0) return;
    e.preventDefault();
    pick(ACCENTS[to]!);
    (e.currentTarget as HTMLElement).querySelectorAll("button")[to]?.focus();
  }
  return (
    <div role="radiogroup" aria-label={t.accent} onKeyDown={onKeyDown} class={cn("flex items-center gap-1", props.class)}>
      <For each={ACCENTS}>
        {(a) => {
          const on = () => accent() === a;
          return (
            <button
              type="button"
              role="radio"
              aria-checked={on() ? "true" : "false"}
              aria-label={t.accents[a] ?? a}
              title={t.accents[a] ?? a}
              tabindex={on() ? 0 : -1}
              onClick={() => pick(a)}
              class={cn(
                "grid cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring",
                props.size === "lg" ? "size-8" : "size-6",
                on() ? "shadow-[inset_0_0_0_1.5px_var(--foreground)]" : "hover:bg-fill-hover",
              )}
            >
              <span class={cn("rounded-full", props.size === "lg" ? "size-5" : "size-3.5", SWATCH[a])} />
            </button>
          );
        }}
      </For>
    </div>
  );
}
