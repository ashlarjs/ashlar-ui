import { createSignal, onSettled } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@ashlar-ui/ui/components/popover";
import { ACCENTS, storedAccent, onThemeChange, type Accent } from "@/lib/theme";
import { ui, type Locale } from "@/lib/i18n";
import { AccentPicker, ThemeSwitch } from "./theme-controls";
import { AshlarMark } from "./logo";

/** Each layer takes its colour from the scoped preset, independently of the page. */
function AccentPreview(props: { accent: Accent }) {
  const position = () => ACCENTS.indexOf(props.accent);
  return (
    <div aria-hidden="true" data-accent={props.accent} class="accent-scene relative isolate grid h-24 place-items-center overflow-hidden rounded-xl bg-primary text-primary-foreground">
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
      <AshlarMark size={32} class="[&_rect]:fill-current!" />
    </div>
  );
}

export default function AccentMenu(props: { locale?: Locale }) {
  const t = ui(props.locale ?? "en");
  const [accent, setAccent] = createSignal<Accent>("neutral");
  const [hover, setHover] = createSignal<Accent>();
  const preview = () => hover() ?? accent();
  const label = (a: Accent) => t.accents[a] ?? a;
  onSettled(() => {
    const sync = () => setAccent(storedAccent());
    sync();
    return onThemeChange(sync);
  });
  return (
    <Popover align="end" sideOffset={10} onOpenChange={() => setHover(undefined)}>
      <PopoverTrigger as={Button} size="icon" variant="ghost" class="accent-trigger rounded-full" aria-label={`${t.accent}: ${label(accent())}`}>
        <span aria-hidden="true" class="accent-fan">
          <span data-accent={accent() === "blue" ? "violet" : "blue"} />
          <span data-accent={accent() === "rose" ? "orange" : "rose"} />
          <span />
        </span>
      </PopoverTrigger>
      <PopoverContent class="w-[19rem] max-h-[calc(100svh-1rem)] gap-3 overflow-y-auto rounded-2xl p-3">
        <AccentPreview accent={preview()} />
        <div class="flex items-center justify-between gap-2 px-0.5">
          <PopoverTitle>{t.accent}</PopoverTitle>
          <span class="text-ui-sm text-muted-foreground">{label(preview())}</span>
        </div>
        <AccentPicker locale={props.locale} size="palette" onPreview={setHover} />
        <div class="flex items-center justify-between border-t border-border px-0.5 pt-3">
          <span class="font-medium">{t.theme}</span>
          <ThemeSwitch locale={props.locale} />
        </div>
      </PopoverContent>
    </Popover>
  );
}
