import { createMemo, For, Show } from "solid-js";
import { CheckIcon, GlobeIcon } from "../icons";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { Menu, MenuContent, MenuLinkItem, MenuTrigger } from "./menu";
import { useLabels } from "./locale-provider";

/*
 * The header control that lists a site's languages. Each option is a link to the same page in that
 * language, labelled in its own language.
 *
 *   <LocaleSwitcher
 *     value="en"
 *     locales={[
 *       { code: "en", label: "English", href: "/docs" },
 *       { code: "ja", label: "日本語", href: "/ja/docs" },
 *     ]}
 *   />
 *
 * The current language carries a check; the others show their short code. Without scripts the menu
 * cannot open; link the languages elsewhere on the page (a footer) if the site must work without
 * JavaScript.
 */

export type LocaleOption = {
  /** Identifies the option; matched against `value`. */
  code: string;
  /** The language's name in that language ("Deutsch", "日本語"). */
  label: string;
  href: string;
  /** BCP 47 tag for `lang` and `hreflang`. Defaults to `code`. */
  lang?: string;
  /** Writing direction of the label. */
  dir?: "ltr" | "rtl";
};

export type LocaleSwitcherProps = {
  locales: readonly LocaleOption[];
  /** Code of the current language. */
  value: string;
  /** `icon` shows only the globe, for phone headers. `responsive`: the globe alone below `sm`, the label from `sm`. */
  size?: "default" | "icon" | "responsive";
  /** Menu alignment to the trigger, in the reading direction. Default "end". */
  align?: "start" | "center" | "end";
  /** Called before the link is followed. Call `event.preventDefault()` to route on the client. */
  onSelect?: (locale: LocaleOption, event: MouseEvent) => void;
  class?: string;
  id?: string;
  disabled?: boolean;
};

export function LocaleSwitcher(props: LocaleSwitcherProps) {
  const labels = useLabels("localeSwitcher");
  const size = () => props.size ?? "default";
  const current = createMemo(() => props.locales.find((l) => l.code === props.value) ?? props.locales[0]);
  const tag = (l: LocaleOption) => l.lang ?? l.code;
  return (
    <Show when={current()}>
      {(cur) => (
        <Menu align={props.align ?? "end"}>
          <MenuTrigger
            as={Button}
            variant="ghost"
            size={size() === "icon" ? "icon-sm" : "sm"}
            data-slot="locale-switcher"
            data-size={size()}
            id={props.id}
            disabled={props.disabled}
            aria-label={labels().languageCurrent(cur().label)}
            class={cn(
              "data-expanded:bg-secondary",
              size() !== "icon" && "text-muted-foreground hover:text-foreground data-expanded:text-foreground",
              // Below `sm` the same square as the icon size.
              size() === "responsive" && "max-sm:size-7 max-sm:px-0 max-sm:has-data-[icon=inline-start]:ps-0",
              props.class,
            )}
          >
            <GlobeIcon data-icon={size() === "icon" ? undefined : "inline-start"} />
            <Show when={size() !== "icon"}>
              <span lang={tag(cur())} dir={cur().dir} class={cn(size() === "responsive" && "max-sm:hidden")}>
                {cur().label}
              </span>
            </Show>
          </MenuTrigger>
          <MenuContent aria-label={labels().language} class="min-w-44">
            <For each={props.locales}>
              {(l) => {
                const on = () => l.code === cur().code;
                return (
                  <MenuLinkItem
                    href={l.href}
                    hreflang={tag(l)}
                    lang={tag(l)}
                    aria-current={on() ? "page" : undefined}
                    onClick={(e: MouseEvent) => props.onSelect?.(l, e)}
                    class={cn(on() && "font-medium text-foreground")}
                  >
                    <span dir={l.dir} class="flex-1">
                      {l.label}
                    </span>
                    <Show when={on()} fallback={<span class="font-mono text-ui-xs text-muted-foreground uppercase">{l.code.split("-")[0]}</span>}>
                      <CheckIcon class="size-3.5 text-foreground" />
                    </Show>
                  </MenuLinkItem>
                );
              }}
            </For>
          </MenuContent>
        </Menu>
      )}
    </Show>
  );
}
