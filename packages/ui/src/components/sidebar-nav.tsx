import { Collapsible as KCollapsible } from "@kobalte/core/collapsible";
import type { JSX, ValidComponent } from "@solidjs/web";
import { dynamic } from "@solidjs/web";
import { createMemo, createSignal, Show, omit, onSettled } from "solid-js";
import { CollapsibleExitHold, useCollapsibleAnimated } from "./collapsible";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronRightIcon, SearchIcon } from "../icons";
import { cn } from "../lib/utils";
import { Kbd } from "./kbd";
import { useLabels } from "./locale-provider";

/*
 * Compact text navigation for docs and settings sidebars: a search field, collapsible sections,
 * folder-like groups and page rows. The current row is a neutral fill plus a 2px bar in the gutter.
 *
 * Groups (`level="group"`) read as folders: a leading chevron, foreground label, and their rows
 * indented behind a guide line that runs down from the chevron. Pages read as files: muted rows.
 *
 * Icons: when a list holds a row or group label with an `icon`, the rows and labels beside it that
 * have none move in by the icon's width, so every text starts on one edge. Set
 * `--sidebar-nav-inset` on a wrapper to force or cancel it.
 *
 *   <SidebarNav>
 *     <SidebarNavSearch shortcut="⌘K" onClick={openSearch} />
 *     <SidebarNavContent aria-label="Docs">
 *       <SidebarNavSection label="Guides" count={3}>
 *         <SidebarNavList>
 *           <SidebarNavLink href="/docs" active>Introduction</SidebarNavLink>
 *         </SidebarNavList>
 *       </SidebarNavSection>
 *     </SidebarNavContent>
 *     <SidebarNavFooter>…</SidebarNavFooter>
 *   </SidebarNav>
 */

// A container whose direct rows or group labels carry an icon sets the inset to the icon slot plus its gap.
const iconInsetScope =
  "[&:has(>[data-slot=sidebar-nav-list]>[data-slot=sidebar-nav-item]>*>[data-slot=sidebar-nav-link-icon])]:[--sidebar-nav-inset:1.5rem] [&:has(>[data-slot=sidebar-nav-section]>[data-slot=sidebar-nav-section-label]_[data-slot=sidebar-nav-section-icon])]:[--sidebar-nav-inset:1.5rem]";
const insetStart = "ps-[calc(0.5rem+var(--sidebar-nav-inset,0px))] pe-2";
// A trailing badge sits 4px inside its row: concentric with it at large radii.
const badgeRadius =
  "[&>[data-slot=badge]]:rounded-[var(--control-radius-sm,min(var(--radius-control-sm),max(calc(var(--radius-md)-0.25rem),0.25rem)))]";
// The current row: the neutral active fill and foreground text, never an accent tint.
const currentRow = "aria-[current=page]:bg-fill-active aria-[current=page]:text-foreground focus-key:aria-[current=page]:bg-fill-strong";

function TrailingBadge(props: { badge?: JSX.Element }) {
  const badge = createMemo(() => props.badge);
  return (
    <Show when={badge()}>
      <span aria-hidden="true" class="ms-auto" />
      {badge()}
    </Show>
  );
}

const sidebarNavVariants = cva("group/sidebar-nav flex min-h-0 flex-1 flex-col", {
  variants: { variant: { default: "", fill: "bg-shell" } },
  defaultVariants: { variant: "default" },
});

export type SidebarNavProps = JSX.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof sidebarNavVariants> & {
    /** `bar` (default): a fill plus a 2px bar in the gutter. `fill`: a fill only, with 32px rows, for a calm docs sidebar. */
    indicator?: "bar" | "fill";
  };

export function SidebarNav(props: SidebarNavProps) {
  const rest = omit(props, "class", "variant", "indicator");
  return (
    <div
      data-slot="sidebar-nav"
      data-variant={props.variant ?? "default"}
      data-indicator={props.indicator ?? "bar"}
      class={cn(sidebarNavVariants({ variant: props.variant }), props.class)}
      {...rest}
    />
  );
}

/** A field-shaped button that opens your search (a command palette). Its text defaults to the locale's "Search". */
export function SidebarNavSearch(props: JSX.ButtonHTMLAttributes<HTMLButtonElement> & { shortcut?: JSX.Element }) {
  const labels = useLabels("sidebarNav");
  const rest = omit(props, "class", "children", "shortcut");
  const shortcut = createMemo(() => props.shortcut);
  return (
    <div data-slot="sidebar-nav-search" class="shrink-0 px-3 pt-3 pb-2">
      <button
        type="button"
        class={cn(
          "flex h-8 w-full cursor-pointer items-center gap-2 frame-lg frame-inset-2 bg-background px-2.5 text-ui text-muted-foreground shadow-well outline-none transition-colors duration-instant hover:text-foreground focus-key:focus-border dark:bg-input/32 [&>[data-slot=kbd]]:rounded-inner-or-2xs",
          props.class,
        )}
        {...rest}
      >
        <SearchIcon class="size-3.5 shrink-0" />
        <span class="flex-1 text-start">{props.children ?? labels().searchPlaceholder}</span>
        <Show when={shortcut()}>
          <Kbd size="sm">{shortcut()}</Kbd>
        </Show>
      </button>
    </div>
  );
}

/** The scrolling list of sections. On mount it scrolls the current row into view when it starts below the fold. */
export function SidebarNavContent(props: JSX.HTMLAttributes<HTMLElement>) {
  let box!: HTMLElement;
  const rest = omit(props, "class", "children");
  onSettled(() => {
    const el = box.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el) return;
    const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    if (top > box.clientHeight - 80) box.scrollTop = Math.max(0, top - box.clientHeight / 2 + el.offsetHeight / 2);
  });
  return (
    <nav
      ref={box}
      data-slot="sidebar-nav-content"
      class={cn("scrollbar-hover scroll-fade-y min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4", props.class)}
      {...rest}
    >
      <div class={cn("flex flex-col gap-4", iconInsetScope)}>{props.children}</div>
    </nav>
  );
}

export type SidebarNavSectionProps = {
  label: JSX.Element;
  /** Muted count after the label. */
  count?: number;
  /** Trailing content on the label row, such as a "New" badge. */
  badge?: JSX.Element;
  /** `section`: a top-level heading; `group`: a folder-like heading; `label`: a muted caption that never folds. */
  level?: "section" | "group" | "label";
  /** Set false for a section with no toggle (always open). */
  collapsible?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Makes the label a link to the section's own page; the chevron still folds it. */
  href?: string;
  /** Element or component for the label link, e.g. a router Link. Implies a link label. */
  labelAs?: ValidComponent;
  /** The label's page is current: the label row gets the active fill and `aria-current="page"`. */
  active?: boolean;
  /** Leading 16px icon, muted until the label is hovered or current. */
  icon?: JSX.Element;
  /** Name of the fold toggle on a link label. Defaults to the locale's "Toggle {label}". */
  toggleLabel?: string;
  class?: string;
  children?: JSX.Element;
};

/** A labelled, collapsible block of rows. Open by default; control it with `open` / `onOpenChange` to persist it. */
export function SidebarNavSection(props: SidebarNavSectionProps) {
  return (
    <Show when={props.level === "label"} fallback={<SidebarNavFoldSection {...props} />}>
      {/* between rows a caption opens a new group, so it takes 8px more above it */}
      <div
        data-slot="sidebar-nav-section"
        data-level="label"
        class={cn("flex flex-col gap-px not-first:mt-[var(--sidebar-nav-caption-space,0px)]", props.class)}
      >
        <div
          data-slot="sidebar-nav-section-label"
          class={cn("flex h-7 items-center gap-1.5 text-ui-sm font-medium text-muted-foreground", insetStart, badgeRadius)}
        >
          <span class="truncate">{props.label}</span>
          <Show when={props.count !== undefined}>
            <span class="text-ui-xs font-normal text-muted-foreground/80 tabular-nums">{props.count}</span>
          </Show>
          <TrailingBadge badge={props.badge} />
        </div>
        <div class={cn("flex flex-col gap-px [--sidebar-nav-caption-space:0.5rem]", iconInsetScope)}>{props.children}</div>
      </div>
    </Show>
  );
}

function SidebarNavFoldSection(props: SidebarNavSectionProps) {
  const labels = useLabels("sidebarNav");
  const icon = createMemo(() => props.icon);
  const hasBadge = createMemo(() => !!props.badge);
  const isLink = () => props.href !== undefined || props.labelAs !== undefined;
  const isGroup = () => props.level === "group";
  const collapsible = () => props.collapsible !== false;
  const labelClass = () =>
    cn(isGroup() ? "h-7 text-ui font-medium text-foreground" : "h-7 text-ui font-semibold text-foreground icon-bold", badgeRadius);
  // a group starts with its chevron slot (16px), so the label sits where an icon row's text does
  const pad = () => (isGroup() ? "gap-1.5 ps-2 pe-2" : icon() ? "gap-2 px-2" : cn("gap-1.5", insetStart));
  const toggleName = () =>
    props.toggleLabel ?? (typeof props.label === "string" ? labels().toggleNamed(props.label) : labels().toggleSection);

  const Icon = (p: { hover: string }) => (
    <Show when={icon()}>
      <span
        aria-hidden="true"
        data-slot="sidebar-nav-section-icon"
        class={cn("flex size-4 shrink-0 items-center justify-center text-muted-foreground transition-colors duration-instant [&>svg]:size-4", p.hover)}
      >
        {icon()}
      </span>
    </Show>
  );
  const Count = () => (
    <Show when={props.count !== undefined}>
      <span class="text-ui-xs font-normal text-muted-foreground/80 tabular-nums">{props.count}</span>
    </Show>
  );
  const Chevron = () => (
    <ChevronRightIcon
      class="size-3.5 shrink-0 text-muted-foreground transition-transform duration-quick ease-ash group-data-expanded/trigger:rotate-90 motion-reduce:transition-none rtl:-scale-x-100 rtl:group-data-expanded/trigger:-rotate-90"
    />
  );
  const ChevronSlot = (p: { children?: JSX.Element }) => (
    <span aria-hidden="true" data-slot="sidebar-nav-section-chevron" class="flex size-4 shrink-0 items-center justify-center">
      {p.children}
    </span>
  );
  const LabelTag = dynamic(() => props.labelAs ?? "a");
  const LabelLink = () => (
    <LabelTag
      href={props.href}
      aria-current={props.active ? "page" : undefined}
      data-slot="sidebar-nav-section-link"
      class={cn(
        "group/nav relative flex min-w-0 flex-1 items-center rounded-md outline-none hover:bg-secondary focus-key:bg-focus-highlight",
        currentRow,
        pad(),
        // the fold toggle sits over the chevron slot at the start
        isGroup() && collapsible() && "ps-[calc(0.5rem+1rem+0.375rem)]",
        labelClass(),
      )}
    >
      <span
        aria-hidden="true"
        class="absolute inset-y-1.5 start-[var(--sidebar-nav-bar,-0.5rem)] w-0.5 rounded-full bg-transparent group-aria-[current=page]/nav:bg-foreground"
      />
      <Show when={isGroup() && !collapsible()}>
        <ChevronSlot />
      </Show>
      <Icon hover="group-hover/nav:text-foreground group-aria-[current=page]/nav:text-foreground" />
      <span class="truncate">{props.label}</span>
      <Count />
      <TrailingBadge badge={props.badge} />
    </LabelTag>
  );

  const heading = () => {
    if (isLink() && isGroup())
      return (
        <div data-slot="sidebar-nav-section-label" class="relative flex items-center">
          <LabelLink />
          <Show when={collapsible()}>
            <KCollapsible.Trigger
              aria-label={toggleName()}
              class="group/trigger absolute start-1 top-0 z-10 grid h-7 w-6 cursor-pointer place-items-center rounded-md outline-none hover:bg-foreground/6 focus-key:focus-border"
            >
              <Chevron />
            </KCollapsible.Trigger>
          </Show>
        </div>
      );
    if (isLink())
      return (
        <div data-slot="sidebar-nav-section-label" class="flex items-center gap-px">
          <LabelLink />
          <Show when={collapsible()}>
            <KCollapsible.Trigger
              aria-label={toggleName()}
              class="group/trigger grid h-7 w-6 shrink-0 cursor-pointer place-items-center rounded-md outline-none hover:bg-secondary focus-key:focus-border"
            >
              <Chevron />
            </KCollapsible.Trigger>
          </Show>
        </div>
      );
    if (collapsible())
      return (
        <KCollapsible.Trigger
          data-slot="sidebar-nav-section-label"
          class={cn(
            "group/trigger flex w-full cursor-pointer items-center rounded-md text-start outline-none hover:bg-secondary focus-key:bg-focus-highlight",
            pad(),
            labelClass(),
          )}
        >
          <Show when={isGroup()}>
            <ChevronSlot>
              <Chevron />
            </ChevronSlot>
          </Show>
          <Icon hover="group-hover/trigger:text-foreground" />
          <span class="truncate">{props.label}</span>
          <Count />
          <TrailingBadge badge={props.badge} />
          <Show when={!isGroup()}>
            <span class={cn("flex", !hasBadge() && "ms-auto")}>
              <Chevron />
            </span>
          </Show>
        </KCollapsible.Trigger>
      );
    return (
      <div data-slot="sidebar-nav-section-label" class={cn("flex items-center", pad(), labelClass())}>
        <Show when={isGroup()}>
          <ChevronSlot />
        </Show>
        <Icon hover="" />
        <span class="truncate">{props.label}</span>
        <Count />
        <TrailingBadge badge={props.badge} />
      </div>
    );
  };

  const [exiting, setExiting] = createSignal(false, { ownedWrite: true });
  return (
    <KCollapsible
      data-slot="sidebar-nav-section"
      data-level={props.level ?? "section"}
      data-active={props.active ? "" : undefined}
      open={collapsible() ? props.open : true}
      defaultOpen={collapsible() ? (props.defaultOpen ?? true) : true}
      onOpenChange={props.onOpenChange}
      forceMount={exiting()}
      class={cn("flex flex-col gap-px", props.class)}
    >
      <CollapsibleExitHold onExiting={setExiting}>
        {heading()}
        <SidebarNavSectionPanel isGroup={isGroup()} icon={Boolean(icon())}>
          {props.children}
        </SidebarNavSectionPanel>
      </CollapsibleExitHold>
    </KCollapsible>
  );
}

function SidebarNavSectionPanel(props: { isGroup: boolean; icon: boolean; children?: JSX.Element }) {
  const animated = useCollapsibleAnimated();
  return (
    <KCollapsible.Content
      data-slot="sidebar-nav-section-panel"
      class={cn(
        // height folds; the panel reaches into the gutter so the current-row bar is not clipped
        "overflow-hidden data-closed:animate-collapsible-up data-closed:duration-quick data-closed:ease-exit data-closed:fill-mode-forwards motion-reduce:animate-none",
        animated() && "data-expanded:animate-collapsible-down data-expanded:duration-standard data-expanded:ease-ash",
        props.isGroup
          ? cn("relative ms-4 ps-1.5 [--sidebar-nav-bar:-0.375rem]", props.icon ? "[--sidebar-nav-inset:1.375rem]" : "[--sidebar-nav-inset:0px]")
          : "-ms-2 ps-2",
      )}
    >
      <Show when={props.isGroup}>
        {/* the guide: runs down from the chevron's centre beside the group's own rows */}
        <span aria-hidden="true" data-slot="sidebar-nav-guide" class="pointer-events-none absolute inset-y-0.5 start-0 w-px bg-border" />
      </Show>
      <div class={cn("flex flex-col gap-px [--sidebar-nav-caption-space:0.5rem]", iconInsetScope)}>{props.children}</div>
    </KCollapsible.Content>
  );
}

/** Rows of a section or group, sharing one left edge. */
export function SidebarNavList(props: JSX.HTMLAttributes<HTMLUListElement>) {
  const rest = omit(props, "class");
  return <ul data-slot="sidebar-nav-list" class={cn("flex flex-col gap-px", iconInsetScope, props.class)} {...rest} />;
}

export type SidebarNavLinkProps = JSX.AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** Element or component to render, e.g. a router Link. Default `a`. */
  as?: ValidComponent;
  /** The current page: a fill, a bar in the gutter and `aria-current="page"`. */
  active?: boolean;
  /** Trailing content, such as a "New" badge. */
  badge?: JSX.Element;
  /** Leading 16px icon, muted until the row is current. */
  icon?: JSX.Element;
};

/** One row, wrapped in its list item. Pass `as` for a router link. */
export function SidebarNavLink(props: SidebarNavLinkProps) {
  const rest = omit(props, "class", "children", "as", "active", "badge", "icon");
  const Tag = dynamic(() => props.as ?? "a");
  const icon = createMemo(() => props.icon);
  return (
    <li data-slot="sidebar-nav-item">
      <Tag
        data-slot="sidebar-nav-link"
        data-active={props.active ? "" : undefined}
        aria-current={props.active ? "page" : undefined}
        class={cn(
          "group/nav relative flex h-7 min-w-0 items-center gap-2 rounded-md text-ui text-muted-foreground outline-none transition-colors duration-instant",
          icon() ? "px-2" : insetStart,
          "hover:bg-secondary hover:text-foreground focus-key:bg-focus-highlight",
          currentRow,
          "aria-[current=page]:font-medium",
          // fill indicator: taller rows, no gutter bar
          "group-data-[indicator=fill]/sidebar-nav:h-8",
          badgeRadius,
          props.class,
        )}
        {...rest}
      >
        <span
          aria-hidden="true"
          class="absolute inset-y-1.5 start-[var(--sidebar-nav-bar,-0.5rem)] w-0.5 rounded-full bg-transparent group-aria-[current=page]/nav:bg-foreground group-data-[indicator=fill]/sidebar-nav:hidden"
        />
        <Show when={icon()}>
          <span
            aria-hidden="true"
            data-slot="sidebar-nav-link-icon"
            class="flex size-4 shrink-0 items-center justify-center text-muted-foreground group-hover/nav:text-foreground group-aria-[current=page]/nav:text-foreground [&>svg]:size-4"
          >
            {icon()}
          </span>
        </Show>
        <span class="min-w-0 flex-1 truncate">{props.children}</span>
        {props.badge}
      </Tag>
    </li>
  );
}

/** Pinned under the list: a changelog link, a version switcher. */
export function SidebarNavFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="sidebar-nav-footer" class={cn("shrink-0 border-t border-border p-2", props.class)} {...rest} />;
}
