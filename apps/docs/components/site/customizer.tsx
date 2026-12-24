import { createMemo, createSignal, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { AccentPicker } from "@ashlar-ui/ui/components/accent-picker";
import { Button } from "@ashlar-ui/ui/components/button";
import { WithTooltip } from "@ashlar-ui/ui/components/tooltip";
import { CodeCopyButton } from "@ashlar-ui/ui/components/code-block";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@ashlar-ui/ui/components/drawer";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { Slider } from "@ashlar-ui/ui/components/slider";
import { MonitorIcon, MoonIcon, SlidersIcon, SunIcon } from "@ashlar-ui/ui/icons";
import { applyTheme, onThemeChange, storedTheme, type ThemeMode } from "@/lib/theme";
import { useT } from "@/lib/i18n";
import { applyTokens, storedTokens, TOKEN_DEFAULTS, tokenCss, type TokenSettings } from "@/lib/customizer";

/*
 * The header's Customize drawer, in place of Quartzdocs' theme menu (the `ThemeMenu` header slot):
 * the site's design tokens, live. Accent and mode use the theme menu's keys; fonts, radius, panel
 * radius and material, corner shape and the dark page tone are written as one <style> block
 * (lib/customizer.ts), which "Copy CSS" hands over for the reader's own globals.css. Non-modal, so
 * the page stays live behind it while the reader tries things.
 */

/* The header's icon-button look (Quartzdocs' theme toggle), so it sits with search and language. */
const headerIcon =
  "grid size-8 place-items-center rounded-full text-foreground/85 outline-none transition-colors duration-instant hover:bg-foreground/[0.07] hover:text-foreground focus-key:bg-focus-highlight focus-key:text-foreground data-expanded:bg-foreground/[0.07]";
export function Customizer() {
  const t = useT();
  const [tokens, setTokens] = createSignal<TokenSettings>({ ...TOKEN_DEFAULTS }, { ownedWrite: true });
  const [mode, setMode] = createSignal<ThemeMode>("system", { ownedWrite: true });
  const [squircle, setSquircle] = createSignal(true, { ownedWrite: true });
  // The trigger's tooltip would sit on top of the open drawer.
  const [open, setOpen] = createSignal(false, { ownedWrite: true });
  onSettled(() => {
    setTokens(storedTokens());
    setSquircle(CSS.supports("corner-shape", "squircle"));
    const sync = () => setMode(storedTheme());
    sync();
    return onThemeChange(sync);
  });

  const set = <K extends keyof TokenSettings>(key: K, value: TokenSettings[K]) => {
    const next = { ...tokens(), [key]: value };
    setTokens(next);
    applyTokens(next);
  };
  const reset = () => {
    setTokens({ ...TOKEN_DEFAULTS });
    applyTokens({ ...TOKEN_DEFAULTS });
  };
  const css = createMemo(() => tokenCss(tokens()));
  const changed = () => css() !== "";

  return (
    <Drawer side="right" modal={false} open={open()} onOpenChange={setOpen}>
      <DrawerTrigger as={WithTooltip} tip={t("customizer.title")} tipDisabled={open()} aria-label={t("customizer.title")} class={headerIcon}>
        <SlidersIcon class="size-4" />
      </DrawerTrigger>
      <DrawerContent class="w-[22rem] max-w-[calc(100vw-1rem)]">
        <DrawerHeader>
          <DrawerTitle>{t("customizer.title")}</DrawerTitle>
          <DrawerDescription>{t("customizer.description")}</DrawerDescription>
        </DrawerHeader>
        <DrawerBody class="flex flex-col gap-section">
          <Field label={t("accent")}>
            <AccentPicker aria-label={t("accent")} class="justify-between gap-2 [&_.ring-offset-background]:ring-offset-popover" />
          </Field>

          <Field label={t("customizer.mode")}>
            <SegmentedControl
              ariaLabel={t("customizer.mode")}
              block
              value={mode()}
              onChange={(m) => {
                setMode(m);
                applyTheme(m);
              }}
              options={[
                { value: "light", label: <SunIcon class="size-4" />, ariaLabel: t("light") },
                { value: "dark", label: <MoonIcon class="size-4" />, ariaLabel: t("dark") },
                { value: "system", label: <MonitorIcon class="size-4" />, ariaLabel: t("system") },
              ]}
            />
          </Field>

          <Field label={t("customizer.font")} hint={t("customizer.fontHint")}>
            <SegmentedControl
              ariaLabel={t("customizer.font")}
              block
              value={tokens().font}
              onChange={(v) => set("font", v)}
              options={[
                { value: "inter", label: <span class="font-[Inter_Variable]">Inter</span> },
                { value: "system", label: <span class="font-[system-ui]">{t("customizer.systemFont")}</span> },
              ]}
            />
          </Field>

          <Field label={t("customizer.heading")} hint={t("customizer.headingHint")}>
            <SegmentedControl
              ariaLabel={t("customizer.headingFont")}
              block
              value={tokens().heading}
              onChange={(v) => set("heading", v)}
              options={[
                { value: "inter", label: <span class="font-[Inter_Variable]">Inter</span> },
                { value: "system", label: <span class="font-[system-ui]">{t("customizer.systemFont")}</span> },
                { value: "serif", label: <span class="font-serif">{t("customizer.serif")}</span> },
              ]}
            />
          </Field>

          <Field label={t("customizer.radius")} value={`×${tokens().radius.toFixed(2)}`}>
            <Slider
              aria-label={t("customizer.radius")}
              min={0}
              max={1.6}
              step={0.05}
              value={tokens().radius}
              onChange={(v) => set("radius", v as number)}
            />
          </Field>

          <Field label={t("customizer.panelRadius")} hint={t("customizer.panelRadiusHint")}>
            <SegmentedControl
              ariaLabel={t("customizer.panelRadius")}
              block
              value={tokens().overlay}
              onChange={(v) => set("overlay", v)}
              options={[
                { value: "lg", label: "lg" },
                { value: "xl", label: "xl" },
                { value: "2xl", label: "2xl" },
                { value: "3xl", label: "3xl" },
              ]}
            />
          </Field>

          <Field label={t("customizer.material")} hint={tokens().material === "frosted" ? t("customizer.frostedHint") : t("customizer.opaqueHint")}>
            <SegmentedControl
              ariaLabel={t("customizer.material")}
              block
              value={tokens().material}
              onChange={(v) => set("material", v)}
              options={[
                { value: "solid", label: t("customizer.solid") },
                { value: "frosted", label: t("customizer.frosted") },
              ]}
            />
          </Field>

          <Show when={squircle()}>
            <Field label={t("customizer.corners")}>
              <SegmentedControl
                ariaLabel={t("customizer.corners")}
                block
                value={tokens().corners}
                onChange={(v) => set("corners", v)}
                options={[
                  { value: "squircle", label: t("customizer.squircle") },
                  { value: "round", label: t("customizer.round") },
                ]}
              />
            </Field>
          </Show>

          <Field label={t("customizer.darkPage")} value={hexOf(tokens().darkPage)} hint={t("customizer.darkPageHint")}>
            <Slider
              aria-label={t("customizer.darkPageLightness")}
              min={10}
              max={28}
              step={0.5}
              value={tokens().darkPage}
              onChange={(v) => set("darkPage", v as number)}
            />
            <Ladder page={tokens().darkPage} />
          </Field>
        </DrawerBody>
        <DrawerFooter class="flex-col items-stretch gap-3">
          <div class="relative rounded-xl bg-well">
            <pre class="max-h-40 overflow-auto p-3 pe-11 font-mono text-ui-xs leading-relaxed text-muted-foreground">
              {changed() ? css() : t("customizer.noCss")}
            </pre>
            <Show when={changed()}>
              <CodeCopyButton value={css} label={t("customizer.copyCss")} class="absolute end-1.5 top-1.5" />
            </Show>
          </div>
          <Button variant="secondary" disabled={!changed()} onClick={reset}>
            {t("customizer.reset")}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

/** A labelled row: name on the left, its current value (or a hint) muted on the right. */
function Field(props: { label: string; value?: string; hint?: string; children: JSX.Element }) {
  return (
    <section class="flex flex-col gap-related">
      <div class="flex items-baseline justify-between gap-2">
        <h3 class="text-ui font-medium">{props.label}</h3>
        <span class="truncate text-ui-sm text-muted-foreground tabular-nums">{props.value ?? props.hint}</span>
      </div>
      {props.children}
    </section>
  );
}

/** The dark tone ladder the slider sets: well, page, code, card. */
function Ladder(props: { page: number }) {
  const t = useT();
  const steps = () => [
    { name: t("customizer.well"), d: -2.5 },
    { name: t("customizer.page"), d: 0 },
    { name: t("customizer.code"), d: 3 },
    { name: t("customizer.card"), d: 6 },
  ];
  return (
    <div class="grid grid-cols-4 gap-1.5" aria-hidden="true">
      {steps().map((s) => (
        <div class="flex flex-col items-center gap-1">
          <span class="h-7 w-full rounded-md shadow-[inset_0_0_0_1px_var(--border)]" style={{ background: `oklch(${props.page + s.d}% 0 0)` }} />
          <span class="text-ui-2xs text-muted-foreground">{s.name}</span>
        </div>
      ))}
    </div>
  );
}

/** OKLCH L (achromatic) as sRGB hex, for showing the page tone the way designers write it. */
function hexOf(L: number): string {
  // Achromatic OKLCH: linear sRGB channel = (L/100)^3; then the sRGB transfer curve.
  const lin = Math.pow(L / 100, 3);
  const srgb = lin <= 0.0031308 ? 12.92 * lin : 1.055 * Math.pow(lin, 1 / 2.4) - 0.055;
  const c = Math.round(Math.min(1, Math.max(0, srgb)) * 255).toString(16).padStart(2, "0");
  return `#${c}${c}${c}`;
}
