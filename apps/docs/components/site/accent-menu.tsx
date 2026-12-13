import { createSignal, onSettled, Show } from "solid-js";
import { ColorPickerPanel } from "@ashlar-ui/ui/components/color-picker";
import { AppearanceIcon, PlusIcon, CheckIcon } from "@ashlar-ui/ui/icons";
import { Button } from "@ashlar-ui/ui/components/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@ashlar-ui/ui/components/popover";
import { ACCENTS, applyAccent, contrast, customStyle, isCustom, storedAccent, onThemeChange, type Accent, type CustomAccent } from "@/lib/theme";
import { ui, type Locale } from "@/lib/i18n";
import { AccentPicker, ThemeSwitch } from "./theme-controls";
import { AshlarMark } from "./logo";

/** Each layer takes its colour from the scoped preset, independently of the page. */
function AccentPreview(props: { accent: Accent }) {
  const position = () => {
    const value = props.accent;
    return isCustom(value) ? 6 : ACCENTS.indexOf(value);
  };
  const style = () => {
    const value = props.accent;
    return isCustom(value) ? customStyle(value) : {};
  };
  return (
    <div aria-hidden="true" data-accent={isCustom(props.accent) ? "custom" : props.accent} style={style()} class="accent-scene relative isolate grid h-24 place-items-center overflow-hidden rounded-xl bg-primary text-primary-foreground">
      <svg viewBox="0 0 280 96" preserveAspectRatio="none" class="absolute inset-0 -z-10 size-full">
        <g style={{ transform: `translateX(${position() * -7}px)` }}>
          <path fill="currentColor" opacity=".15" d="M-10 78C65 62 47 -4 148 13S272 70 338 -4V-10H-10Z"/>
          <path fill="currentColor" opacity=".19" d="M-10 59C79 27 56 -5 166 4S274 42 338 -22V-24H-10Z"/>
          <path fill="currentColor" opacity=".13" d="M-10 43C62 15 66 -37 178 -10L-10 -32Z"/>
        </g>
        <g style={{ transform: `translateX(${position() * 8}px)` }}>
          {Array.from({ length: 24 }, (_, i) => (
            <path fill="none" stroke="currentColor" stroke-width=".7" opacity=".36"
              d={`M-48 ${39+i*4} C40 ${18+i*2} 72 ${140-i*1.8} 183 ${72+i*1.8} S276 ${-35+i*5} 336 ${20+i*4}`}/>
          ))}
        </g>
      </svg>
      <AshlarMark size={32} />
    </div>
  );
}

export default function AccentMenu(props: { locale?: Locale }) {
  const t = ui(props.locale ?? "en");
  const [accent, setAccent] = createSignal<Accent>("neutral");
  const [hover, setHover] = createSignal<Accent>();
  let customButton!: HTMLButtonElement;
  const [editing, setEditing] = createSignal(false);
  const [draft, setDraft] = createSignal<CustomAccent>("#000000");
  const preview = () => hover() ?? (editing() ? draft() : accent());
  const label = (a: Accent) => isCustom(a) ? a.toUpperCase() : (t.accents[a] ?? a);
  const toggleEditor = (button: HTMLButtonElement) => {
    if (!editing()) {
      // Resolve the current token in the active colour scheme, including OKLCH presets.
      const ctx = document.createElement("canvas").getContext("2d");
      if (ctx) {
        ctx.fillStyle = getComputedStyle(button).getPropertyValue("--primary").trim();
        ctx.fillRect(0, 0, 1, 1);
        const rgb = ctx.getImageData(0, 0, 1, 1).data;
        setDraft(`#${Array.from(rgb.slice(0, 3), n => n.toString(16).padStart(2, "0")).join("")}`);
      }
    }
    setEditing(!editing());
  };
  onSettled(() => {
    const sync = () => setAccent(storedAccent());
    sync();
    return onThemeChange(sync);
  });
  return (
    <Popover align="end" sideOffset={10} onOpenChange={() => { setHover(undefined); setEditing(false); }}>
      <PopoverTrigger as={Button} size="icon" variant="ghost" class="accent-trigger rounded-full" aria-label={`${t.accent}: ${label(accent())}`}>
        <AppearanceIcon class="size-[18px]" />
      </PopoverTrigger>
      <PopoverContent class="w-[19rem] max-h-[calc(100svh-1rem)] gap-3 overflow-y-auto rounded-2xl p-3">
        <AccentPreview accent={preview()} />
        <div class="flex items-center justify-between gap-2 px-0.5">
          <PopoverTitle>{t.accent}</PopoverTitle>
          <span class="text-ui-sm text-muted-foreground">{label(preview())}</span>
        </div>
        <div class="flex items-center gap-1.5">
          <AccentPicker locale={props.locale} size="palette" onPreview={setHover} onPick={() => setEditing(false)} />
          <Button variant="ghost" size="icon" ref={customButton} data-focus="inset" aria-label={t.palette.custom} aria-expanded={editing() ? "true" : "false"}
            class="custom-accent grid h-11 w-9 shrink-0 cursor-pointer place-items-center rounded-lg outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--popover)] focus-visible:[&>span]:bg-foreground focus-visible:[&>span]:text-background"
            onClick={(e) => toggleEditor(e.currentTarget)}>
            <span class="grid size-5 place-items-center rounded-full bg-popover text-popover-foreground shadow-chip">
              <Show when={isCustom(accent()) && !editing()} fallback={<PlusIcon class="size-3.5" />}>
                <CheckIcon class="size-3.5" />
              </Show>
            </span>
          </Button>
        </div>
        <Show when={editing()}>
          <div class="flex flex-col gap-3 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200">
            <ColorPickerPanel value={draft()} labels={t.palette} aria-label={t.palette.custom}
              class="w-full" onChange={(hex) => { if (isCustom(hex)) setDraft(hex); }} />
            <div class="flex items-center justify-between gap-1">
              <span class="text-ui-sm text-muted-foreground">{t.palette.contrast} <strong class="font-mono font-medium text-foreground">{contrast(draft()).ratio.toFixed(2)}:1</strong></span>
              <Button size="sm" onClick={() => { applyAccent(draft()); setEditing(false); customButton.focus({ preventScroll: true }); }}>{t.palette.apply}</Button>
            </div>
          </div>
        </Show>
        <div class="flex items-center justify-between px-0.5 pt-1">
          <span class="font-medium">{t.theme}</span>
          <ThemeSwitch locale={props.locale} />
        </div>
      </PopoverContent>
    </Popover>
  );
}
