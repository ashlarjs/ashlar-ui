import type { JSX } from "@solidjs/web";
import { createMemo, For, Show } from "solid-js";
import { CheckIcon, ChevronsUpDownIcon, PlusIcon } from "../icons";
import { cn } from "../lib/utils";
import { NavMenu, NavMenuContent, NavMenuGroup, NavMenuItem, NavMenuLabel, NavMenuSeparator, NavMenuTrigger } from "../lib/nav-menu";
import { useLocale } from "./locale-provider";

/*
 * Team / workspace switcher for the top of an app sidebar: the current workspace's mark, name and
 * plan, opening a menu of the others plus "Create workspace". `collapsed` shrinks it to the mark
 * for an icon rail.
 *
 *   <WorkspaceSwitcher
 *     workspaces={[{ id: "acme", name: "Acme", plan: "Pro" }]}
 *     value="acme"
 *     onValueChange={setWorkspace}
 *     onCreate={() => setCreating(true)}
 *   />
 *
 * shortcut: the menu is Kobalte's DropdownMenu styled by lib/nav-menu; switch to the shared Menu
 * component once it lands.
 */

export type Workspace = {
  id: string;
  name: string;
  /** Second line: plan, role or slug. */
  plan?: string;
  /** Custom mark (logo). Defaults to the first letter on a solid tile. */
  logo?: JSX.Element;
};

export type WorkspaceSwitcherProps = {
  workspaces: readonly Workspace[];
  value: string;
  onValueChange: (id: string) => void;
  onCreate?: () => void;
  createLabel?: string;
  /** Show only the mark (icon-rail sidebars). */
  collapsed?: boolean;
  /** Menu alignment to the trigger. Default "start". */
  align?: "start" | "center" | "end";
  class?: string;
  id?: string;
  "aria-label"?: string;
  disabled?: boolean;
};

export function WorkspaceMark(props: { workspace: Workspace; class?: string }) {
  return (
    <span
      aria-hidden="true"
      data-slot="workspace-mark"
      class={cn(
        "grid size-6 shrink-0 place-items-center overflow-hidden rounded-md bg-primary text-ui-xs font-semibold icon-bold text-primary-foreground shadow-primary [&_svg]:size-3.5",
        props.class,
      )}
    >
      {props.workspace.logo ?? props.workspace.name.slice(0, 1).toUpperCase()}
    </span>
  );
}

export function WorkspaceSwitcher(props: WorkspaceSwitcherProps) {
  const locale = useLocale();
  const current = createMemo(() => props.workspaces.find((w) => w.id === props.value) ?? props.workspaces[0]);
  const align = () => props.align ?? "start";
  return (
    <Show when={current()}>
      {(cur) => (
        <NavMenu placement={(align() === "center" ? "bottom" : `bottom-${align()}`) as "bottom"}>
          <NavMenuTrigger
            data-slot="workspace-switcher"
            id={props.id}
            disabled={props.disabled}
            aria-label={props["aria-label"] ?? locale.labels.workspaceSwitch(cur().name)}
            class={cn(
              "frame-inner frame-inset-2 flex h-10 w-full min-w-0 cursor-pointer items-center gap-2.5 px-2 text-start text-ui outline-none transition-colors duration-instant hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring data-expanded:bg-secondary",
              props.collapsed && "justify-center gap-0 px-0",
              props.class,
            )}
          >
            <WorkspaceMark workspace={cur()} />
            <span
              class={cn(
                "flex min-w-0 flex-1 flex-col leading-tight transition-opacity duration-standard ease-ash",
                props.collapsed && "pointer-events-none w-0 flex-none opacity-0",
              )}
            >
              <span class="truncate font-semibold">{cur().name}</span>
              <Show when={cur().plan}>
                <span class="truncate text-ui-xs text-muted-foreground">{cur().plan}</span>
              </Show>
            </span>
            <Show when={!props.collapsed}>
              <ChevronsUpDownIcon aria-hidden="true" class="size-3.5 shrink-0 text-muted-foreground" />
            </Show>
          </NavMenuTrigger>
          <NavMenuContent class="w-60">
            <NavMenuGroup>
              <NavMenuLabel>{locale.labels.workspaces}</NavMenuLabel>
              <For each={props.workspaces}>
                {(w, i) => (
                  <NavMenuItem onSelect={() => props.onValueChange(w.id)} textValue={w.name} class="min-h-8">
                    <WorkspaceMark workspace={w} class="size-5 rounded-sm" />
                    <span class="min-w-0 flex-1 truncate">{w.name}</span>
                    {w.id === cur().id ? (
                      <CheckIcon class="text-foreground!" />
                    ) : (
                      i() < 9 && <span class="ms-auto text-ui-xs tracking-widest text-muted-foreground">⌘{i() + 1}</span>
                    )}
                  </NavMenuItem>
                )}
              </For>
            </NavMenuGroup>
            <Show when={props.onCreate}>
              <NavMenuSeparator />
              <NavMenuItem onSelect={() => props.onCreate?.()}>
                <PlusIcon />
                {props.createLabel ?? locale.labels.createWorkspace}
              </NavMenuItem>
            </Show>
          </NavMenuContent>
        </NavMenu>
      )}
    </Show>
  );
}
