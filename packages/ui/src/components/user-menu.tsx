import type { JSX } from "@solidjs/web";
import { createSignal, Show } from "solid-js";
import { ArrowRightIcon, ChevronsUpDownIcon } from "../icons";
import { cn } from "../lib/utils";
import { NavMenu, NavMenuContent, NavMenuItem, NavMenuSeparator, NavMenuTrigger } from "../lib/nav-menu";
import { useFormatLocale, useLabels } from "./locale-provider";

/*
 * The signed-in user at the foot of an app sidebar (or in a top bar): avatar, name and email,
 * opening a menu you fill with NavMenuItems (profile, theme, sign out). The menu starts with the
 * account card; `setup` adds a profile setup bar with the next step at its foot.
 *
 *   <UserMenu name="Dana Chen" email="dana@acme.dev">
 *     <NavMenuItem>Profile</NavMenuItem>
 *     <NavMenuSeparator />
 *     <NavMenuItem variant="destructive">Sign out</NavMenuItem>
 *   </UserMenu>
 *
 * shortcut: the menu is Kobalte's DropdownMenu styled by lib/nav-menu and the avatar is drawn
 * here; switch both to the shared Menu and Avatar components once they land.
 */

export type UserMenuSetup = {
  /** Steps finished so far. */
  done: number;
  total: number;
  /** The next open step, offered as a menu item under the bar. */
  next?: string;
  onContinue?: () => void;
};

export type UserMenuProps = {
  class?: string;
  id?: string;
  /** Names the trigger while only the avatar shows (compact or collapsed). Expanded, the visible name names it. */
  "aria-label"?: string;
  disabled?: boolean;
  name: string;
  email?: string;
  /** Photo URL; falls back to initials. */
  image?: string;
  /** Avatar only (icon rail). */
  collapsed?: boolean;
  /** `compact` is a bare avatar button, e.g. for a top bar. Default `row`. */
  variant?: "row" | "compact";
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  /** Profile setup progress at the foot of the menu. */
  setup?: UserMenuSetup;
  /** Menu items, under the account card. */
  children?: JSX.Element;
};

function initialsOf(name: string) {
  return name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** A round photo that falls back to initials when missing or broken. */
function UserAvatar(props: { name: string; image?: string; class?: string }) {
  const [broken, setBroken] = createSignal(false);
  return (
    <span
      aria-hidden="true"
      data-slot="user-avatar"
      class={cn("grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-ui-xs font-medium text-muted-foreground", props.class)}
    >
      {/* Initials come from CSS, not a text node: in a compact trigger they would otherwise be read as the
          visible label and fail to match its name (WCAG 2.5.3). */}
      <Show when={props.image && !broken()} fallback={<span data-initials={initialsOf(props.name)} class="before:content-[attr(data-initials)]" />}>
        <img src={props.image} alt="" class="size-full object-cover" onError={() => setBroken(true)} />
      </Show>
    </span>
  );
}

function SetupProgress(props: UserMenuSetup) {
  const labels = useLabels("userMenu");
  const locale = useFormatLocale();
  const total = () => Math.max(0, Number.isFinite(props.total) ? props.total : 0);
  const done = () => Math.min(total(), Math.max(0, Number.isFinite(props.done) ? props.done : 0));
  const ratio = () => (total() > 0 ? done() / total() : 0);
  const nf = () => new Intl.NumberFormat(locale());
  return (
    <>
      <NavMenuSeparator />
      <div data-slot="user-menu-setup" class="flex flex-col gap-1.5 px-2 pt-1 pb-1.5">
        <div class="flex items-center justify-between text-ui-sm">
          <span class="text-muted-foreground">{labels().profileSetup}</span>
          <span class="tabular-nums text-muted-foreground">
            {nf().format(done())}/{nf().format(total())}
          </span>
        </div>
        <span
          role="progressbar"
          aria-label={labels().profileSetup}
          aria-valuemin={0}
          aria-valuemax={total()}
          aria-valuenow={done()}
          class="block h-1 overflow-hidden rounded-full bg-muted"
        >
          {/* Fills from empty as the menu opens. */}
          <span
            class="block h-full origin-left rounded-full bg-foreground transition-transform duration-slow ease-ash starting:scale-x-0 motion-reduce:transition-none rtl:origin-right"
            style={{ transform: `scaleX(${ratio()})` }}
          />
        </span>
      </div>
      <Show when={props.next && done() < total()}>
        <NavMenuItem onSelect={() => props.onContinue?.()}>
          <span class="min-w-0 flex-1 truncate">{labels().nextStep(props.next!)}</span>
          <ArrowRightIcon class="rtl:-scale-x-100" />
        </NavMenuItem>
      </Show>
    </>
  );
}

export function UserMenu(props: UserMenuProps) {
  const labels = useLabels("userMenu");
  const variant = () => props.variant ?? "row";
  const compact = () => props.collapsed || variant() === "compact";
  return (
    <NavMenu placement={`${props.side ?? "top"}-${props.align ?? "start"}`.replace("-center", "") as "top"}>
      <NavMenuTrigger
        data-slot="user-menu"
        // Expanded, the visible name and email name the trigger (WCAG 2.5.3); compact or collapsed, only the
        // avatar shows, so it needs a label.
        aria-label={compact() ? (props["aria-label"] ?? labels().accountMenu(props.name)) : undefined}
        class={cn(
          "flex min-w-0 cursor-pointer items-center rounded-inner text-start text-ui outline-none transition-colors duration-instant hover:bg-secondary focus-key:focus-border data-expanded:bg-secondary",
          compact() ? (variant() === "compact" ? "size-8 justify-center" : "h-10 w-full justify-center") : "h-11 w-full gap-2.5 px-2",
          props.class,
        )}
        id={props.id}
        disabled={props.disabled}
      >
        <UserAvatar name={props.name} image={props.image} class={variant() === "compact" ? "size-6" : undefined} />
        <Show when={!compact()}>
          <span class="flex min-w-0 flex-1 flex-col leading-tight">
            <span class="truncate font-medium">{props.name}</span>
            <Show when={props.email}>
              <span class="truncate text-ui-xs text-muted-foreground">{props.email}</span>
            </Show>
          </span>
          <ChevronsUpDownIcon aria-hidden="true" class="size-3.5 shrink-0 text-muted-foreground" />
        </Show>
      </NavMenuTrigger>
      <NavMenuContent class="w-60">
        <div data-slot="user-menu-account" role="presentation" class="flex items-center gap-2.5 px-2 pt-1.5 pb-2">
          <UserAvatar name={props.name} image={props.image} class="size-8" />
          <span class="flex min-w-0 flex-col leading-tight">
            <span class="truncate text-ui font-medium" title={props.name}>
              {props.name}
            </span>
            <Show when={props.email}>
              <span class="truncate text-ui-xs text-muted-foreground" title={props.email}>
                {props.email}
              </span>
            </Show>
          </span>
        </div>
        <NavMenuSeparator />
        {props.children}
        <Show when={props.setup}>{(setup) => <SetupProgress {...setup()} />}</Show>
      </NavMenuContent>
    </NavMenu>
  );
}
