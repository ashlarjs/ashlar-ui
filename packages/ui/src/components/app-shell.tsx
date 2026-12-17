import { Collapsible as KCollapsible } from "@kobalte/core/collapsible";
// Namespace import: `Dialog.Content` on the merged root is replaced by AlertDialogContent once
// @kobalte/core/alert-dialog loads (it Object.assigns onto the same function), the named exports are not.
import * as KDialog from "@kobalte/core/dialog";
import { dynamic, type JSX } from "@solidjs/web";
import { createExitHold } from "../lib/presence";
import { children as resolveChildren, createContext, createMemo, createSignal, createUniqueId, omit, onSettled, Show, untrack, useContext } from "solid-js";
import { ChevronDownIcon, ChevronRightIcon, MenuIcon, SidebarIcon, XIcon } from "../icons";
import { cn } from "../lib/utils";
import { useLocale } from "./locale-provider";
import { Tooltip, TooltipContent, TooltipKbd, TooltipTrigger, WithTooltip } from "./tooltip";

/*
 * Application shell: a header, a collapsible sidebar and the main surface, in three layouts
 * (`floating`, `inset`, `split`) and two frames (`page` fills the viewport, `window` is a bounded
 * desktop-style frame). Below `lg` a page shell's sidebar moves into a slide-over drawer.
 *
 *   <AppShell layout="inset">
 *     <AppShellHeader>…</AppShellHeader>
 *     <AppShellSidebar>
 *       <AppShellSidebarContent>
 *         <AppShellSidebarMenu>
 *           <AppShellSidebarItem icon={<HomeIcon />} label="Home" href="/" active />
 *         </AppShellSidebarMenu>
 *       </AppShellSidebarContent>
 *     </AppShellSidebar>
 *     <AppShellMain>…</AppShellMain>
 *   </AppShell>
 *
 * ⌘B / Ctrl+B toggles the sidebar of the shell last focused or clicked.
 *
 * shortcut: the mobile drawer is Kobalte's Dialog styled here; switch to the shared Drawer once it
 * lands. Search, workspace switching and account rows use SearchButton, WorkspaceSwitcher and
 * UserMenu inside the sidebar rather than shell-specific copies.
 */

const MOBILE_QUERY = "(width < 64rem)";

/* ───────────────────────── Shortcut registry ───────────────────────── */

type HotkeyEntry = { key: string; run: () => void };
const hotkeyStack: HotkeyEntry[] = [];

function onShellHotkey(e: KeyboardEvent) {
  if (!(e.metaKey || e.ctrlKey) || e.altKey || e.defaultPrevented) return;
  const key = e.key.toLowerCase();
  for (let i = hotkeyStack.length - 1; i >= 0; i--) {
    if (hotkeyStack[i]!.key !== key) continue;
    e.preventDefault();
    hotkeyStack[i]!.run();
    return;
  }
}

/** Registers a ⌘/Ctrl shortcut; the returned function moves it to the top of the stack (the shell in use wins). */
function registerHotkey(key: string, run: () => void) {
  const entry: HotkeyEntry = { key: key.toLowerCase(), run };
  hotkeyStack.push(entry);
  if (hotkeyStack.length === 1) window.addEventListener("keydown", onShellHotkey);
  return {
    claim() {
      const at = hotkeyStack.indexOf(entry);
      if (at >= 0 && at !== hotkeyStack.length - 1) {
        hotkeyStack.splice(at, 1);
        hotkeyStack.push(entry);
      }
    },
    dispose() {
      const at = hotkeyStack.indexOf(entry);
      if (at >= 0) hotkeyStack.splice(at, 1);
      if (hotkeyStack.length === 0) window.removeEventListener("keydown", onShellHotkey);
    },
  };
}

/* ───────────────────────── Contexts ───────────────────────── */

export type AppShellLayout = "floating" | "inset" | "split";
export type AppShellVariant = "window" | "page";
export type AppShellCollapsible = "icon" | "offcanvas" | "none";
export type StatusTone = "success" | "warning" | "destructive" | "info";

const STATUS_DOT: Record<StatusTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  info: "bg-info",
};

export type AppShellContextValue = {
  readonly open: boolean;
  readonly state: "expanded" | "collapsed";
  readonly layout: AppShellLayout;
  readonly variant: AppShellVariant;
  readonly isMobile: boolean;
  readonly mobileOpen: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  setMobileOpen: (open: boolean) => void;
};

const AppShellContext = createContext<AppShellContextValue | null>(null);

/** The surrounding shell's state, layout, variant and mobile drawer controls. */
export function useAppShell() {
  const ctx = useContext(AppShellContext);
  if (!ctx) throw new Error("AppShell parts must be used inside <AppShell>");
  return ctx;
}

type SidebarPanelContextValue = {
  readonly collapsed: boolean;
  readonly side: "left" | "right";
  readonly surface: "card" | "shell";
};

const SidebarPanelContext = createContext<SidebarPanelContextValue>({ collapsed: false, side: "left", surface: "shell" });

/* ───────────────────────── Shell root ───────────────────────── */

export type AppShellProps = JSX.HTMLAttributes<HTMLDivElement> & {
  /**
   * `floating`: the sidebar is a raised card over the shell surface. `inset`: the sidebar sits on
   * the shell surface and the main content in an inset panel. `split`: flush columns split by a hairline.
   */
  layout?: AppShellLayout;
  /** `page` fills the viewport; header and sidebar stick while the page scrolls. `window` is a bounded frame with its own scroll areas. */
  variant?: AppShellVariant;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** ⌘/Ctrl key that toggles the sidebar. `null` turns the shortcut off. Default "b". */
  shortcut?: string | null;
};

export function AppShell(props: AppShellProps) {
  const rest = omit(props, "layout", "variant", "open", "defaultOpen", "onOpenChange", "shortcut", "class", "style");
  const [inner, setInner] = createSignal(props.defaultOpen ?? true);
  const [mobileOpen, setMobileOpen] = createSignal(false);
  const [isMobile, setIsMobile] = createSignal(false);
  const open = () => props.open ?? inner();
  const layout = () => props.layout ?? "floating";
  const variant = () => props.variant ?? "page";
  const setOpen = (next: boolean) => {
    if (props.open === undefined) setInner(next);
    props.onOpenChange?.(next);
  };
  const toggle = () => setOpen(!open());
  let claim = () => {};

  onSettled(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onMq = () => {
      setIsMobile(mq.matches);
      if (!mq.matches) setMobileOpen(false);
    };
    onMq();
    mq.addEventListener("change", onMq);
    const key = props.shortcut === undefined ? "b" : props.shortcut;
    const hotkey = key ? registerHotkey(key, toggle) : undefined;
    if (hotkey) claim = hotkey.claim;
    return () => {
      mq.removeEventListener("change", onMq);
      hotkey?.dispose();
    };
  });

  const ctx: AppShellContextValue = {
    get open() {
      return open();
    },
    get state() {
      return open() ? "expanded" : "collapsed";
    },
    get layout() {
      return layout();
    },
    get variant() {
      return variant();
    },
    get isMobile() {
      return isMobile();
    },
    get mobileOpen() {
      return mobileOpen();
    },
    setOpen,
    toggle,
    setMobileOpen,
  };

  return (
    <AppShellContext value={ctx}>
      <div
        data-slot="app-shell"
        data-state={ctx.state}
        data-layout={layout()}
        data-variant={variant()}
        onFocusIn={() => claim()}
        onPointerDown={() => claim()}
        style={{
          "--app-shell-header-height": variant() === "window" ? "2.75rem" : "3rem",
          "--app-shell-sidebar-width": "15.5rem",
          "--app-shell-sidebar-icon-width": "3.375rem",
          "--app-shell-rail-width": "3rem",
          ...(typeof props.style === "object" ? props.style : {}),
        }}
        class={cn(
          "group/app-shell grid grid-cols-[auto_minmax(0,1fr)] bg-shell text-foreground",
          "[--app-shell-top:0px] [--app-shell-band-top:0.5rem]",
          layout() === "inset" && variant() === "page" ? "[--app-shell-gap:0.1875rem]" : "[--app-shell-gap:0px]",
          // With a header in row 1, the sidebar and main move to row 2 and drop the top gap.
          "[&:has(>[data-slot=app-shell-header])]:[--app-shell-top:var(--app-shell-header-height)]",
          "[&:has(>[data-slot=app-shell-header])]:[--app-shell-band-top:0px]",
          "[&:has(>[data-slot=app-shell-header])]:[--app-shell-gap:0px]",
          "[&:has(>[data-slot=app-shell-header])>[data-slot=sidebar]]:row-span-1 [&:has(>[data-slot=app-shell-header])>[data-slot=sidebar]]:row-start-2",
          "[&:has(>[data-slot=app-shell-header])>[data-slot=app-shell-main]]:row-span-1 [&:has(>[data-slot=app-shell-header])>[data-slot=app-shell-main]]:row-start-2",
          // Without a sidebar, the inset or floating panel gets a matching leading gutter.
          layout() !== "split" && "[&:not(:has(>[data-slot=sidebar]))>[data-slot=app-shell-main]]:ms-2",
          variant() === "page"
            ? "min-h-svh grid-rows-[auto_1fr]"
            : cn(
                // Dark mode has no visible shadow, so the window is a focal panel with a hairline instead.
                "grid-rows-[auto_minmax(0,1fr)] overflow-hidden shadow-raised dark:border dark:border-border dark:frame-border",
                layout() === "split" ? "frame-xl frame-inset-2 bg-background" : "frame-2xl frame-inset-2 bg-shell",
              ),
          props.class,
        )}
        {...rest}
      />
    </AppShellContext>
  );
}

/* ───────────────────────── Header ───────────────────────── */

/** Decorative three-dot window controls for desktop-style frames. */
export function AppShellWindowControls(props: JSX.HTMLAttributes<HTMLSpanElement> & { tone?: "neutral" | "color" }) {
  const rest = omit(props, "tone", "class");
  const dot = (tint: string) => cn("size-2.5 rounded-full", props.tone === "color" ? tint : "bg-foreground/15");
  return (
    <span data-slot="app-shell-window-controls" aria-hidden="true" class={cn("inline-flex shrink-0 items-center gap-1.5", props.class)} {...rest}>
      <span class={dot("bg-destructive/85")} />
      <span class={dot("bg-warning/85")} />
      <span class={dot("bg-success/85")} />
    </span>
  );
}

export type AppShellHeaderProps = JSX.HTMLAttributes<HTMLElement> & {
  /** Leading cluster. Defaults to `<AppShellTrigger />`; `null` leaves it out. */
  leading?: JSX.Element | null;
};

/** Full-width top bar above the sidebar and main panels. */
export function AppShellHeader(props: AppShellHeaderProps) {
  const shell = useAppShell();
  const rest = omit(props, "leading", "class", "children");
  const hasLeading = () => props.leading !== null;
  return (
    <header
      data-slot="app-shell-header"
      class={cn(
        "col-span-full row-start-1 flex h-(--app-shell-header-height) min-w-0 items-center gap-2 bg-shell pe-3",
        shell.variant === "page" && "sticky top-0 z-40",
        shell.layout === "split" && "border-b border-border",
        props.class,
      )}
      {...rest}
    >
      <Show when={hasLeading()}>
        <div
          data-slot="app-shell-header-leading"
          class={cn(
            "flex h-full shrink-0 items-center gap-2",
            shell.variant === "page" ? "min-w-(--app-shell-sidebar-icon-width) justify-center px-2" : "ps-3.5",
          )}
        >
          {props.leading === undefined ? <AppShellTrigger /> : props.leading}
        </div>
      </Show>
      <div data-slot="app-shell-header-content" class={cn("flex h-full min-w-0 flex-1 items-center gap-2", !hasLeading() && "ps-3")}>
        {props.children}
      </div>
    </header>
  );
}

/** Toggles the sidebar on desktop, or opens the navigation drawer on narrow page shells. */
export function AppShellTrigger(props: JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  const locale = useLocale();
  const shell = useAppShell();
  const rest = omit(props, "class", "onClick", "aria-label");
  const usesDrawer = () => shell.variant === "page" && shell.isMobile;
  const label = () => (usesDrawer() ? locale.labels.openNavigation : shell.open ? locale.labels.collapseSidebar : locale.labels.expandSidebar);
  return (
    <WithTooltip
      type="button"
      tip={props["aria-label"] ?? label()}
      data-slot="app-shell-trigger"
      data-state={shell.state}
      aria-expanded={(usesDrawer() ? shell.mobileOpen : shell.open) ? "true" : "false"}
      aria-label={props["aria-label"] ?? label()}
      onClick={(e) => {
        if (typeof props.onClick === "function") props.onClick(e);
        if (e.defaultPrevented) return;
        if (shell.variant === "page" && window.matchMedia(MOBILE_QUERY).matches) shell.setMobileOpen(true);
        else shell.toggle();
      }}
      class={cn(
        "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-control-sm text-muted-foreground transition-colors duration-instant outline-none",
        "hover:bg-fill-hover hover:text-foreground focus-key:focus-border [&_svg]:size-4",
        props.class,
      )}
      {...rest}
    >
      <SidebarIcon class={cn(shell.variant === "page" && "max-lg:hidden")} />
      <Show when={shell.variant === "page"}>
        <MenuIcon class="lg:hidden" />
      </Show>
    </WithTooltip>
  );
}

/* ───────────────────────── Sidebar ───────────────────────── */

export type AppShellSidebarProps = Omit<JSX.HTMLAttributes<HTMLElement>, "children"> & {
  side?: "left" | "right";
  /** `icon` collapses to an icon rail, `offcanvas` to nothing, `none` stays open. Default "icon". */
  collapsible?: AppShellCollapsible;
  /** Heading of the drawer shown below `lg`. Defaults to the locale's "Navigation". */
  mobileTitle?: JSX.Element;
  /** Whether narrow viewports move the sidebar into a drawer. Defaults to `variant === "page"`. */
  mobileDrawer?: boolean;
  /** A narrow `<AppShellRail>` beside the sidebar body; it stays when the sidebar collapses. */
  rail?: JSX.Element;
  panelClass?: string;
  children?: JSX.Element;
};

/** Collapsible sidebar; adapts to the shell's layout. The width change runs at duration-calm. */
export function AppShellSidebar(props: AppShellSidebarProps) {
  const locale = useLocale();
  const shell = useAppShell();
  const rest = omit(props, "side", "collapsible", "mobileTitle", "mobileDrawer", "rail", "panelClass", "class", "children", "aria-label");
  const side = () => props.side ?? "left";
  const collapsible = () => props.collapsible ?? "icon";
  const hasRail = () => props.rail != null;
  const collapsed = () => collapsible() !== "none" && !shell.open;
  const drawer = () => props.mobileDrawer ?? shell.variant === "page";
  const floating = () => shell.layout === "floating";
  const offcanvas = () => collapsed() && collapsible() === "offcanvas";

  const width = () => {
    if (hasRail()) return collapsed() ? "var(--app-shell-rail-width)" : "calc(var(--app-shell-rail-width) + var(--app-shell-sidebar-width))";
    const extra = floating() ? " + 0.5rem" : "";
    if (collapsed()) return collapsible() === "offcanvas" ? "0px" : `calc(var(--app-shell-sidebar-icon-width)${extra})`;
    return `calc(var(--app-shell-sidebar-width)${extra})`;
  };

  const panel = (inDrawer: boolean): SidebarPanelContextValue => ({
    get collapsed() {
      return inDrawer || hasRail() ? false : collapsed();
    },
    get side() {
      return side();
    },
    get surface() {
      return !inDrawer && floating() ? "card" : "shell";
    },
  });

  return (
    <>
      <aside
        data-slot="sidebar"
        data-state={collapsed() ? "collapsed" : "expanded"}
        data-collapsible={collapsed() ? collapsible() : undefined}
        data-layout={shell.layout}
        data-side={side()}
        data-rail={hasRail() ? "" : undefined}
        aria-label={props["aria-label"] ?? locale.labels.sidebar}
        style={{ width: width() }}
        class={cn(
          "group/sidebar peer relative row-span-2 row-start-1 shrink-0 self-stretch transition-[width] duration-calm ease-ash motion-reduce:transition-none",
          side() === "right" ? "order-last col-start-3" : "col-start-1",
          drawer() && "max-lg:hidden",
          floating() && (offcanvas() ? "overflow-hidden p-0" : "pt-(--app-shell-band-top) pb-2 ps-2"),
          !floating() && offcanvas() && "overflow-hidden",
          shell.variant === "page" && "sticky top-(--app-shell-top) h-[calc(100svh-var(--app-shell-top))] self-start",
          props.class,
        )}
        {...rest}
      >
        <div
          data-slot="app-shell-sidebar-panel"
          inert={offcanvas()}
          class={cn(
            "flex h-full w-full overflow-hidden text-foreground",
            hasRail() ? (side() === "right" ? "flex-row-reverse" : "flex-row") : "flex-col",
            floating()
              ? cn("gap-1.5 frame-p-2 bg-card shadow-raised", shell.variant === "window" ? "frame-inner" : "frame-xl")
              : cn("gap-1.5 bg-shell p-2", shell.layout === "split" && (side() === "left" ? "border-e border-border" : "border-s border-border")),
            props.panelClass,
          )}
        >
          <Show
            when={hasRail()}
            fallback={<SidebarPanelContext value={panel(false)}>{props.children}</SidebarPanelContext>}
          >
            <div data-slot="app-shell-rail-column" class="flex h-full w-(--app-shell-rail-width) shrink-0 flex-col">
              {props.rail}
            </div>
            <div
              data-slot="app-shell-sidebar-secondary"
              inert={collapsed()}
              class={cn(
                "flex min-w-0 flex-1 flex-col transition-opacity duration-standard ease-ash motion-reduce:transition-none",
                side() === "left" ? "border-s border-border/70 ps-1.5" : "border-e border-border/70 pe-1.5",
                collapsed() && "opacity-0",
              )}
            >
              <SidebarPanelContext value={panel(false)}>{props.children}</SidebarPanelContext>
            </div>
          </Show>
        </div>
      </aside>

      <Show when={drawer() && shell.isMobile}>
        <KDialog.Root open={shell.mobileOpen} onOpenChange={shell.setMobileOpen}>
          <KDialog.Portal>
            <KDialog.Overlay class="fixed inset-0 z-50 bg-black/40 data-expanded:animate-in data-expanded:fade-in-0 data-expanded:duration-standard data-closed:animate-out data-closed:fade-out-0 data-closed:duration-quick" />
            <KDialog.Content
              data-slot="app-shell-drawer"
              class={cn(
                "fixed inset-y-2 z-50 flex w-[min(20rem,calc(100vw-1rem))] flex-col frame-2xl bg-shell text-foreground shadow-surface outline-none",
                side() === "left" ? "start-2" : "end-2",
                "data-expanded:animate-in data-expanded:duration-standard data-expanded:ease-ash data-closed:animate-out data-closed:duration-quick data-closed:ease-exit motion-reduce:slide-in-from-left-0 motion-reduce:slide-out-to-left-0",
                side() === "left"
                  ? "data-expanded:slide-in-from-left-4 data-closed:slide-out-to-left-4 data-expanded:fade-in-0 data-closed:fade-out-0"
                  : "data-expanded:slide-in-from-right-4 data-closed:slide-out-to-right-4 data-expanded:fade-in-0 data-closed:fade-out-0",
              )}
              onClick={(e: MouseEvent) => {
                // Following a link closes the drawer.
                if ((e.target as HTMLElement).closest("a[href]")) shell.setMobileOpen(false);
              }}
            >
              <div class="flex h-14 shrink-0 items-center gap-2 px-4">
                <KDialog.Title class="flex min-w-0 flex-1 items-center gap-2 text-ui-lg font-semibold icon-bold">
                  {props.mobileTitle ?? locale.labels.navigation}
                </KDialog.Title>
                <KDialog.CloseButton
                  aria-label={locale.labels.close}
                  class="-me-2 inline-flex size-7 items-center justify-center rounded-control-sm text-muted-foreground outline-none hover:bg-fill-hover hover:text-foreground focus-key:focus-border [&_svg]:size-4"
                >
                  <XIcon />
                </KDialog.CloseButton>
              </div>
              <div class="flex min-h-0 flex-1 overflow-hidden">
                <Show when={hasRail()}>
                  <div class="flex h-full w-12 shrink-0 flex-col border-e border-border/70">{props.rail}</div>
                </Show>
                <div class="flex min-h-0 min-w-0 flex-1 flex-col gap-1.5 px-2.5 pb-3">
                  <SidebarPanelContext value={panel(true)}>{props.children}</SidebarPanelContext>
                </div>
              </div>
            </KDialog.Content>
          </KDialog.Portal>
        </KDialog.Root>
      </Show>
    </>
  );
}

/* ───────────────────────── Main ───────────────────────── */

/** The main surface beside the sidebar. */
export function AppShellMain(props: JSX.HTMLAttributes<HTMLElement>) {
  const shell = useAppShell();
  const rest = omit(props, "class", "children");
  const insetPage = () => shell.variant === "page" && shell.layout === "inset";
  return (
    <main
      data-slot="app-shell-main"
      class={cn(
        "relative col-start-2 row-span-2 row-start-1 flex min-w-0 flex-col",
        shell.variant === "window"
          ? cn(
              "min-h-0 overflow-y-auto overscroll-contain",
              shell.layout === "floating" && "pt-(--app-shell-band-top) pe-2 pb-2 ps-2",
              shell.layout === "inset" && "mt-(--app-shell-band-top) me-2 mb-2 frame-inner bg-background inset-ring-[0.5px] inset-ring-shell-border",
              shell.layout === "split" && "bg-background",
            )
          : cn(
              "bg-background",
              insetPage() && "mt-(--app-shell-gap) me-1.5 mb-1.5 rounded-shell inset-ring-[0.5px] inset-ring-shell-border max-lg:ms-1.5",
              shell.layout === "floating" && "bg-shell p-2",
              "[&:has(>[data-slot=app-shell-inset-header])>[data-slot=app-shell-cap]]:hidden",
            ),
        props.class,
      )}
      {...rest}
    >
      <Show when={insetPage()}>
        {/* Redraws the rounded top edge under the sticky page header while the page scrolls. */}
        <div aria-hidden="true" data-slot="app-shell-cap" class="pointer-events-none sticky top-[calc(var(--app-shell-top)+var(--app-shell-gap))] z-30 h-0">
          <div class="absolute inset-x-0 -top-(--app-shell-gap) h-[calc(1rem+var(--app-shell-gap))] overflow-hidden bg-shell">
            <div class="mt-(--app-shell-gap) h-8 rounded-t-shell bg-background inset-ring-[0.5px] inset-ring-shell-border" />
          </div>
        </div>
      </Show>
      {props.children}
    </main>
  );
}

export type AppShellMainHeaderProps = JSX.HTMLAttributes<HTMLElement> & {
  /** Start with an `<AppShellTrigger />` and a divider, for sidebar-first panels. Default false. */
  trigger?: boolean;
};

/** A header pinned to the top of `AppShellMain`: a view title, a toolbar. */
export function AppShellMainHeader(props: AppShellMainHeaderProps) {
  const shell = useAppShell();
  const rest = omit(props, "trigger", "class", "children");
  const inner = () => (
    <div class={cn("flex min-w-0 items-center gap-2 px-3", shell.variant === "window" ? "h-11" : "h-12", props.class)}>
      <Show when={props.trigger}>
        <AppShellTrigger />
        <span aria-hidden="true" class="me-1 h-4 w-px shrink-0 self-center bg-border" />
      </Show>
      {props.children}
    </div>
  );
  return (
    <Show
      when={shell.variant === "page" && shell.layout === "inset"}
      fallback={
        <header
          data-slot="app-shell-inset-header"
          class={cn(
            "sticky top-0 z-30 shrink-0",
            // Floating: the main area sits on the shell itself, so the header takes the shell tone
            // and needs no rule. Otherwise it is a band over the page surface.
            shell.layout === "floating" ? "bg-shell" : "border-b border-border/70 bg-background/95 backdrop-blur-sm",
          )}
          {...rest}
        >
          {inner()}
        </header>
      }
    >
      <header data-slot="app-shell-inset-header" class="sticky top-[calc(var(--app-shell-top)+var(--app-shell-gap))] z-30 shrink-0 bg-shell" {...rest}>
        <div aria-hidden="true" class="absolute inset-x-0 bottom-full h-(--app-shell-gap) bg-shell" />
        <div class="h-12 overflow-hidden">
          <div class="h-16 rounded-t-shell bg-background inset-ring-[0.5px] inset-ring-shell-border">{inner()}</div>
        </div>
      </header>
    </Show>
  );
}

/* ───────────────────────── Sidebar parts ───────────────────────── */

export function AppShellSidebarHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div
      data-slot="app-shell-sidebar-header"
      // A search button fills the sidebar, not its 16rem header width (which would overflow it).
      class={cn("flex shrink-0 flex-col gap-1.5 [&>[data-slot=search-button]]:w-full", props.class)} {...rest} />;
}

export function AppShellSidebarContent(props: JSX.HTMLAttributes<HTMLDivElement> & { /** `false` inside an outer scroller. Default true. */ scrollable?: boolean }) {
  const rest = omit(props, "class", "scrollable");
  return (
    <div
      data-slot="app-shell-sidebar-content"
      class={cn(
        "flex flex-col gap-3",
        (props.scrollable ?? true) && "min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain scrollbar-thin",
        props.class,
      )}
      {...rest}
    />
  );
}

export function AppShellSidebarFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="app-shell-sidebar-footer" class={cn("mt-auto flex shrink-0 flex-col gap-1 border-t border-border/60 pt-1.5", props.class)} {...rest} />;
}

export function AppShellSidebarSeparator(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="app-shell-sidebar-separator" role="separator" class={cn("mx-1 h-px bg-border/60", props.class)} {...rest} />;
}

export function AppShellSidebarGroup(props: JSX.HTMLAttributes<HTMLElement>) {
  const rest = omit(props, "class");
  return <section data-slot="app-shell-sidebar-group" class={cn("flex min-w-0 flex-col gap-0.5", props.class)} {...rest} />;
}

export type AppShellSidebarGroupLabelProps = JSX.HTMLAttributes<HTMLDivElement> & {
  /** Trailing button (an add action). Hidden while collapsed. */
  action?: JSX.Element;
  /** Make the label a disclosure button for the group. */
  collapsible?: boolean;
  open?: boolean;
  onToggle?: () => void;
};

/** Section caption; a quiet rule while the sidebar is an icon rail. */
export function AppShellSidebarGroupLabel(props: AppShellSidebarGroupLabelProps) {
  const panel = useContext(SidebarPanelContext);
  const rest = omit(props, "action", "collapsible", "open", "onToggle", "class", "children");
  return (
    <Show when={!panel.collapsed} fallback={<div data-slot="app-shell-sidebar-group-divider" aria-hidden="true" class="mx-1.5 my-1 h-px bg-border/60" />}>
      <div
        data-slot="app-shell-sidebar-group-label"
        class={cn("group/label flex h-7 items-center justify-between gap-1 px-2 text-ui-xs font-medium text-muted-foreground", props.class)}
        {...rest}
      >
        <Show when={props.collapsible} fallback={<span class="min-w-0 truncate">{props.children}</span>}>
          <button
            type="button"
            aria-expanded={(props.open ?? true) ? "true" : "false"}
            onClick={() => props.onToggle?.()}
            class="flex min-w-0 cursor-pointer items-center gap-1 rounded-sm py-0.5 text-start outline-none transition-colors duration-instant hover:text-foreground focus-key:focus-border"
          >
            <span class="truncate">{props.children}</span>
            <ChevronDownIcon
              class={cn("size-3 shrink-0 transition-transform duration-quick ease-ash motion-reduce:transition-none", !(props.open ?? true) && "-rotate-90 rtl:rotate-90")}
            />
          </button>
        </Show>
        <Show when={props.action}>
          <div class="flex shrink-0 items-center gap-0.5">{props.action}</div>
        </Show>
      </div>
    </Show>
  );
}

export function AppShellSidebarMenu(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="app-shell-sidebar-menu" role="list" class={cn("flex min-w-0 flex-col gap-0.5", props.class)} {...rest} />;
}

export function AppShellSidebarSub(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="app-shell-sidebar-sub" role="list" class={cn("ms-3.5 mt-0.5 flex flex-col gap-0.5 border-s border-border/70 ps-2", props.class)} {...rest} />;
}

export type AppShellSidebarItemProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type"> & {
  icon?: JSX.Element;
  label: string;
  /** Tooltip text while collapsed. Defaults to the label. */
  tooltip?: string;
  /** Shortcut shown in the collapsed tooltip. */
  shortcut?: string;
  /** Muted trailing text (`16.6 GB`, `:5173`, a time). */
  meta?: JSX.Element;
  badge?: number | string;
  /** Status dot: beside the meta when expanded, on the icon corner when collapsed. */
  statusDot?: StatusTone;
  variant?: "default" | "outline";
  active?: boolean;
  /** Hover / focus actions beside the row (not nested in its button). */
  actions?: JSX.Element;
  /** Render the row as a link. */
  href?: string;
  /** Nested items, in a disclosure under the row while expanded. */
  children?: JSX.Element;
  defaultOpen?: boolean;
  itemOpen?: boolean;
  onItemOpenChange?: (open: boolean) => void;
};

/** A navigation or resource row: full label and metadata when expanded, a centred icon with a tooltip when collapsed. */
export function AppShellSidebarItem(props: AppShellSidebarItemProps) {
  const panel = useContext(SidebarPanelContext);
  const rest = omit(
    props,
    "icon", "label", "tooltip", "shortcut", "meta", "badge", "statusDot", "variant", "active", "actions", "href",
    "children", "defaultOpen", "itemOpen", "onItemOpenChange", "class", "onClick", "aria-label",
  );
  const kids = resolveChildren(() => props.children);
  const hasChildren = () => kids.toArray().filter((k) => k != null && k !== false).length > 0;
  const [innerOpen, setInnerOpen] = createSignal(untrack(() => props.defaultOpen) ?? false);
  const subOpen = () => props.itemOpen ?? innerOpen();
  const setSubOpen = (next: boolean) => {
    if (props.itemOpen === undefined) setInnerOpen(next);
    props.onItemOpenChange?.(next);
  };
  const disclosure = () => hasChildren() && !panel.collapsed;
  const subId = createUniqueId();
  const tag = dynamic(() => (props.href ? "a" : "button"));

  const activeFill = () =>
    props.variant === "outline"
      ? "bg-fill-active font-medium text-foreground shadow-[inset_0_0_0_1px_var(--border-strong)] focus-key:data-active:bg-fill-strong"
      : "bg-fill-active font-medium text-foreground focus-key:data-active:bg-fill-strong";
  const inactiveFill = () =>
    props.variant === "outline"
      ? "bg-secondary/80 font-medium text-foreground shadow-[inset_0_0_0_1px_var(--border)] hover:bg-fill-hover"
      : "text-foreground/85 hover:bg-fill-hover hover:text-foreground";

  const row = (
    <div
      role="listitem"
      data-slot="app-shell-sidebar-row"
      data-active={props.active ? "" : undefined}
      class={cn("group/row flex min-w-0 items-center gap-0.5", panel.collapsed && "justify-center")}
    >
      <Tooltip side={panel.side === "left" ? "right" : "left"} sideOffset={8} disabled={!panel.collapsed}>
        <TooltipTrigger
          as={tag}
          type={props.href ? undefined : "button"}
          href={props.href}
          data-slot="app-shell-sidebar-item"
          data-active={props.active ? "" : undefined}
          aria-current={props.active && !disclosure() ? "page" : undefined}
          aria-expanded={disclosure() ? (subOpen() ? "true" : "false") : undefined}
          aria-controls={disclosure() ? subId : undefined}
          aria-label={props["aria-label"] ?? (panel.collapsed ? props.label : undefined)}
          onClick={(e: MouseEvent) => {
            if (typeof props.onClick === "function") (props.onClick as (e: MouseEvent) => void)(e);
            if (disclosure() && !e.defaultPrevented) setSubOpen(!subOpen());
          }}
          class={cn(
            "relative flex cursor-pointer items-center text-ui no-underline transition-colors duration-instant outline-none focus-key:bg-focus-highlight [&_svg]:size-4 [&_svg]:shrink-0",
            panel.collapsed ? "mx-auto size-9 justify-center rounded-inner px-0" : "h-8 min-w-0 flex-1 gap-2.5 rounded-inner px-2 text-start",
            props.active ? activeFill() : inactiveFill(),
            props.class,
          )}
          {...rest}
        >
          <Show when={props.icon}>
            <span class="relative grid size-4 shrink-0 place-items-center text-muted-foreground group-data-active/row:text-foreground">
              {props.icon}
              <Show when={panel.collapsed && props.statusDot}>
                <span
                  aria-hidden="true"
                  class={cn("absolute -end-1.5 -top-1 size-1.5 rounded-full ring-2", panel.surface === "card" ? "ring-card" : "ring-shell", STATUS_DOT[props.statusDot!])}
                />
              </Show>
            </span>
          </Show>
          <Show when={!panel.collapsed}>
            <span class="min-w-0 flex-1 truncate">{props.label}</span>
            <Show when={props.statusDot || props.meta !== undefined || props.badge !== undefined}>
              <span class="ms-auto flex shrink-0 items-center gap-1.5">
                <Show when={props.badge !== undefined}>
                  <span class="text-ui-xs font-medium text-muted-foreground tabular-nums">{props.badge}</span>
                </Show>
                <Show when={props.meta !== undefined}>
                  <span class={cn("text-ui-xs tabular-nums", props.statusDot === "success" ? "font-medium text-success-text" : "text-muted-foreground")}>
                    {props.meta}
                  </span>
                </Show>
                <Show when={props.statusDot && props.meta === undefined && props.badge === undefined}>
                  <span aria-hidden="true" class={cn("size-1.5 rounded-full", STATUS_DOT[props.statusDot!])} />
                </Show>
              </span>
            </Show>
            <Show when={hasChildren()}>
              <ChevronRightIcon
                class={cn(
                  "ms-auto size-3.5 shrink-0 text-muted-foreground transition-transform duration-quick ease-ash motion-reduce:transition-none rtl:-scale-x-100",
                  subOpen() && "rotate-90 rtl:-rotate-90",
                )}
              />
            </Show>
          </Show>
        </TooltipTrigger>
        <TooltipContent>
          <span>{props.tooltip ?? props.label}</span>
          <Show when={props.meta !== undefined}>
            <span class="ms-1.5 text-muted-foreground tabular-nums">{props.meta}</span>
          </Show>
          <Show when={props.shortcut}>
            <TooltipKbd>{props.shortcut}</TooltipKbd>
          </Show>
        </TooltipContent>
      </Tooltip>
      <Show when={!panel.collapsed && props.actions}>
        <div class="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity duration-instant group-focus-within/row:opacity-100 group-hover/row:opacity-100">
          {props.actions}
        </div>
      </Show>
    </div>
  );

  const subExiting = createExitHold(subOpen);
  const initialSubOpen = untrack(subOpen);
  const subAnimated = createMemo<boolean>((prev) => Boolean(prev) || subOpen() !== initialSubOpen);
  return (
    <Show when={disclosure()} fallback={row}>
      <KCollapsible open={subOpen()} onOpenChange={setSubOpen} forceMount={subExiting()}>
        {row}
        <KCollapsible.Content
          id={subId}
          class={cn(
            "overflow-hidden data-closed:animate-collapsible-up data-closed:duration-quick data-closed:ease-exit data-closed:fill-mode-forwards motion-reduce:animate-none",
            subAnimated() && "data-expanded:animate-collapsible-down data-expanded:duration-standard data-expanded:ease-ash",
          )}
        >
          <AppShellSidebarSub>{kids()}</AppShellSidebarSub>
        </KCollapsible.Content>
      </KCollapsible>
    </Show>
  );
}

/* ───────────────────────── Activity rail ───────────────────────── */

type RailSide = "right" | "left" | "top" | "bottom";
const RailContext = createContext<{ readonly side: RailSide; readonly orientation: "vertical" | "horizontal" }>({ side: "right", orientation: "vertical" });

export type AppShellRailProps = JSX.HTMLAttributes<HTMLElement> & {
  orientation?: "vertical" | "horizontal";
  /** Where item tooltips open. Defaults to right (vertical) or top (horizontal). */
  tooltipSide?: RailSide;
};

/** A narrow icon strip for multi-pane workspaces and editors. */
export function AppShellRail(props: AppShellRailProps) {
  const rest = omit(props, "orientation", "tooltipSide", "class");
  const orientation = () => props.orientation ?? "vertical";
  const ctx = {
    get side() {
      return props.tooltipSide ?? (orientation() === "horizontal" ? "top" : "right");
    },
    get orientation() {
      return orientation();
    },
  };
  return (
    <RailContext value={ctx}>
      <nav
        data-slot="app-shell-rail"
        data-orientation={orientation()}
        class={cn(
          "flex shrink-0 items-center gap-1",
          orientation() === "horizontal" ? "h-12 w-full min-w-0 flex-row overflow-x-auto overscroll-x-contain px-2 scrollbar-none" : "h-full w-12 flex-col py-2",
          props.class,
        )}
        {...rest}
      />
    </RailContext>
  );
}

export type AppShellRailItemProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type"> & {
  label: string;
  icon: JSX.Element;
  shortcut?: string;
  active?: boolean;
  /** A count, or `true` for a new-activity dot. */
  badge?: number | boolean;
  /** Render the item as a link. */
  href?: string;
};

export function AppShellRailItem(props: AppShellRailItemProps) {
  const locale = useLocale();
  const rail = useContext(RailContext);
  const rest = omit(props, "label", "icon", "shortcut", "active", "badge", "href", "class", "aria-label");
  const tag = dynamic(() => (props.href ? "a" : "button"));
  return (
    <Tooltip side={rail.side} sideOffset={6}>
      <TooltipTrigger
        as={tag}
        type={props.href ? undefined : "button"}
        href={props.href}
        data-slot="app-shell-rail-item"
        data-active={props.active ? "" : undefined}
        aria-current={props.active ? "page" : undefined}
        aria-label={props["aria-label"] ?? props.label}
        class={cn(
          "relative flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-inner text-muted-foreground transition-colors duration-instant outline-none hover:bg-fill-hover hover:text-foreground focus-key:bg-focus-highlight data-active:bg-fill-active data-active:text-foreground [&_svg]:size-4.5 [&_svg]:shrink-0",
          props.class,
        )}
        {...rest}
      >
        {props.icon}
        <Show when={props.badge !== undefined && props.badge !== false}>
          <span
            data-slot="app-shell-rail-badge"
            class={cn(
              "absolute end-0.5 top-0.5 flex items-center justify-center rounded-full bg-foreground text-background ring-2 ring-shell",
              props.badge === true ? "size-2" : "h-3.5 min-w-3.5 px-1 text-ui-2xs font-semibold tabular-nums",
            )}
          >
            {props.badge === true ? <span class="sr-only">{locale.labels.newActivity}</span> : (props.badge as number) > 99 ? "99+" : props.badge}
          </span>
        </Show>
      </TooltipTrigger>
      <TooltipContent>
        {props.label}
        <Show when={props.shortcut}>
          <TooltipKbd>{props.shortcut}</TooltipKbd>
        </Show>
      </TooltipContent>
    </Tooltip>
  );
}

export function AppShellRailGroup(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rail = useContext(RailContext);
  const rest = omit(props, "class");
  return (
    <div
      data-slot="app-shell-rail-group"
      role="group"
      class={cn("flex shrink-0 items-center gap-1", rail.orientation === "horizontal" ? "flex-row" : "flex-col", props.class)}
      {...rest}
    />
  );
}

export function AppShellRailSeparator(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rail = useContext(RailContext);
  const rest = omit(props, "class");
  return (
    <div
      data-slot="app-shell-rail-separator"
      role="separator"
      aria-orientation={rail.orientation === "horizontal" ? "vertical" : "horizontal"}
      class={cn("shrink-0 bg-border", rail.orientation === "horizontal" ? "mx-1 h-5 w-px" : "my-1 h-px w-5", props.class)}
      {...rest}
    />
  );
}

export function AppShellRailSpacer(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="app-shell-rail-spacer" aria-hidden="true" class={cn("min-w-2 flex-1", props.class)} {...rest} />;
}
