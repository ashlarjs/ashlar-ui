import { createMemo, For, Show } from "solid-js";
import { CheckIcon, ChevronsUpDownIcon } from "../icons";
import { cn } from "../lib/utils";
import { NavMenu, NavMenuContent, NavMenuGroup, NavMenuItem, NavMenuLabel, NavMenuTrigger } from "../lib/nav-menu";
import { Badge } from "./badge";
import { buttonVariants } from "./button";
import { useLabels } from "./locale-provider";

/*
 * The docs version picker at the top of a sidebar. Each version is a link, with an optional tag.
 *
 *   <VersionSwitcher
 *     value="v2"
 *     versions={[
 *       { value: "v2", label: "v2", href: "/docs", tag: "latest" },
 *       { value: "v1", label: "v1", href: "/v1/docs", tag: "archived" },
 *     ]}
 *   />
 *
 * shortcut: the menu is Kobalte's DropdownMenu styled by lib/nav-menu; switch to the shared Menu
 * component once it lands. Without scripts the menu cannot open; link the versions elsewhere on
 * the page (a footer) if the site must work without JavaScript.
 */

export type VersionTag = "latest" | "beta" | "archived";

export type VersionOption = {
  /** Identifies the option; matched against the switcher's `value`. */
  value: string;
  label: string;
  href: string;
  /** `latest`, `beta` and `archived` are labelled from the locale; any other text shows as written. */
  tag?: VersionTag | (string & {});
};

export type VersionSwitcherProps = {
  versions: readonly VersionOption[];
  /** Value of the version being read. */
  value: string;
  /** `compact`: content width at the small height, for a header. `default` fills its container, as in a sidebar. */
  size?: "default" | "compact";
  /** Called before the link is followed. Call `event.preventDefault()` to route on the client. */
  onSelect?: (version: VersionOption, event: MouseEvent) => void;
  class?: string;
  id?: string;
  disabled?: boolean;
};

const TAG_VARIANT: Record<VersionTag, "success" | "primary" | "outline"> = {
  latest: "success",
  beta: "primary",
  archived: "outline",
};

export function VersionTagBadge(props: { tag: string }) {
  const labels = useLabels("versionSwitcher");
  const preset = () => (props.tag in TAG_VARIANT ? (props.tag as VersionTag) : undefined);
  const text = () => {
    const p = preset();
    if (!p) return props.tag;
    return { latest: labels().versionLatest, beta: labels().versionBeta, archived: labels().versionArchived }[p];
  };
  return (
    <Badge data-tag={props.tag} size="sm" variant={preset() ? TAG_VARIANT[preset()!] : "chip"}>
      {text()}
    </Badge>
  );
}

export function VersionSwitcher(props: VersionSwitcherProps) {
  const labels = useLabels("versionSwitcher");
  const size = () => props.size ?? "default";
  const current = createMemo(() => props.versions.find((v) => v.value === props.value) ?? props.versions[0]);
  return (
    <Show when={current()}>
      {(cur) => (
        <NavMenu placement="bottom-start" sameWidth={size() === "default"}>
          <NavMenuTrigger
            data-slot="version-switcher"
            data-size={size()}
            id={props.id}
            disabled={props.disabled}
            aria-label={labels().versionCurrent(cur().label)}
            class={cn(
              buttonVariants({ variant: "secondary", size: size() === "compact" ? "sm" : "default" }),
              "justify-between font-normal data-expanded:bg-foreground/6",
              size() === "default" && "w-full",
              props.class,
            )}
          >
            <span class="flex min-w-0 items-center gap-2">
              <span class="text-muted-foreground">{labels().version}</span>
              <span class="truncate font-medium">{cur().label}</span>
            </span>
            <ChevronsUpDownIcon data-icon="inline-end" class="size-3.5 text-muted-foreground" />
          </NavMenuTrigger>
          <NavMenuContent class={size() === "compact" ? "min-w-40" : undefined}>
            <NavMenuGroup>
              <NavMenuLabel class="sr-only">{labels().version}</NavMenuLabel>
              <For each={props.versions}>
                {(v) => (
                  <NavMenuItem
                    href={v.href}
                    textValue={v.label}
                    aria-current={v.value === cur().value ? "page" : undefined}
                    onClick={(e: MouseEvent) => props.onSelect?.(v, e)}
                    class="ps-7"
                  >
                    <Show when={v.value === cur().value}>
                      <span class="absolute start-2 flex size-4 items-center justify-center">
                        <CheckIcon class="text-foreground!" />
                      </span>
                    </Show>
                    <span class="min-w-0 flex-1 truncate">{v.label}</span>
                    <Show when={v.tag}>{(tag) => <VersionTagBadge tag={tag()} />}</Show>
                  </NavMenuItem>
                )}
              </For>
            </NavMenuGroup>
          </NavMenuContent>
        </NavMenu>
      )}
    </Show>
  );
}
