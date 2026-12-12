import { createSignal, For, onSettled } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Menu, MenuContent, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "@ashlar-ui/ui/components/menu";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { ACCENTS, applyAccent, storedAccent, onThemeChange, type Accent } from "@/lib/theme";
import { ui, type Locale } from "@/lib/i18n";

export const SWATCH: Record<Accent, string> = {
  neutral: "bg-foreground",
  blue: "bg-[oklch(54.61%_0.2152_262.88)]",
  green: "bg-[oklch(54.5%_0.1191_162.48)]",
  orange: "bg-[oklch(64.6%_0.1988_41.12)]",
  rose: "bg-[oklch(58.6%_0.2352_17.59)]",
  violet: "bg-[oklch(55.8%_0.288_302.32)]",
};

/** Header accent button: a dot in the current accent that opens the preset menu. */
export default function AccentMenu(props: { locale?: Locale }) {
  const t = ui(props.locale ?? "en");
  const label = (a: Accent) => t.accents[a] ?? a;
  const [accent, setAccent] = createSignal<Accent>("neutral");
  onSettled(() => {
    const sync = () => setAccent(storedAccent());
    sync();
    return onThemeChange(sync);
  });
  return (
    <Menu align="end">
      <MenuTrigger as={Button} size="icon-sm" variant="ghost" aria-label={`${t.accent}: ${label(accent())}`}>
        <span class={cn("size-3.5 rounded-full", SWATCH[accent()])} />
      </MenuTrigger>
      <MenuContent aria-label={t.accent} class="w-44">
        <MenuRadioGroup
          value={accent()}
          onChange={(v) => {
            setAccent(v as Accent);
            applyAccent(v as Accent);
          }}
        >
          <For each={ACCENTS}>
            {(a) => (
              <MenuRadioItem value={a} closeOnSelect>
                <span class={cn("size-3 rounded-full", SWATCH[a])} />
                {label(a)}
              </MenuRadioItem>
            )}
          </For>
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
