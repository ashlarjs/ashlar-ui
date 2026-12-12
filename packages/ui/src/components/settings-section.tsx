import type { JSX, ValidComponent } from "@solidjs/web";
import { dynamic } from "@solidjs/web";
import { Show, omit } from "solid-js";
import { ChevronRightIcon, ExternalLinkIcon } from "../icons";
import { cn } from "../lib/utils";

/*
 * Settings pages in the native desktop shape: a section title, then a grouped card of rows (label
 * and help at the start, control at the end) split by hairlines, with an optional footer band for
 * Save. A sub-nav moves between pages.
 *
 *   <SettingsSection>
 *     <SettingsSectionHeader><SettingsSectionTitle>Notifications</SettingsSectionTitle></SettingsSectionHeader>
 *     <SettingsGroup>
 *       <SettingsRow>
 *         <SettingsRowText><SettingsRowTitle>Weekly digest</SettingsRowTitle></SettingsRowText>
 *         <Switch />
 *       </SettingsRow>
 *       <SettingsGroupFooter><Button size="sm">Save</Button></SettingsGroupFooter>
 *     </SettingsGroup>
 *   </SettingsSection>
 */

export function SettingsSection(props: JSX.HTMLAttributes<HTMLElement>) {
  const rest = omit(props, "class");
  return <section data-slot="settings-section" class={cn("flex min-w-0 flex-col gap-3", props.class)} {...rest} />;
}

export function SettingsSectionHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="settings-section-header" class={cn("flex flex-col gap-1 px-1", props.class)} {...rest} />;
}

export function SettingsSectionTitle(props: JSX.HTMLAttributes<HTMLHeadingElement>) {
  const rest = omit(props, "class");
  return <h2 data-slot="settings-section-title" class={cn("font-heading text-ui-lg font-semibold text-balance icon-bold", props.class)} {...rest} />;
}

export function SettingsSectionDescription(props: JSX.HTMLAttributes<HTMLParagraphElement>) {
  const rest = omit(props, "class");
  return <p data-slot="settings-section-description" class={cn("text-ui text-pretty text-muted-foreground", props.class)} {...rest} />;
}

/** The grouped card. `tone="destructive"` frames a danger zone. */
export function SettingsGroup(props: JSX.HTMLAttributes<HTMLDivElement> & { tone?: "default" | "destructive" }) {
  const rest = omit(props, "class", "tone");
  return (
    <div
      data-slot="settings-group"
      data-tone={props.tone ?? "default"}
      class={cn(
        "flex flex-col overflow-hidden rounded-xl bg-card text-ui text-card-foreground shadow-raised",
        props.tone === "destructive" && "inset-ring inset-ring-destructive/30",
        props.class,
      )}
      {...rest}
    />
  );
}

export type SettingsRowProps = JSX.HTMLAttributes<HTMLElement> & {
  /** Render as another element, e.g. `"label"` so the whole row toggles its control, or a router link. */
  as?: ValidComponent;
  href?: string;
  target?: string;
  rel?: string;
  /**
   * The whole row is one control (opens a page, a link, a dialog): hover and press fill, focus ring,
   * a trailing chevron. Renders a `<button>` unless `as` gives another element.
   */
  interactive?: boolean;
  /** Muted text before the chevron, such as the current value ("English", "3 connected"). */
  detail?: JSX.Element;
  /** Trailing chevron on an interactive row. Default true. */
  chevron?: boolean;
  /** Row height: `default` for settings with a description, `sm` for dense one-line rows. */
  size?: "default" | "sm";
};

/** One setting. Wraps the control under the text on narrow widths. */
export function SettingsRow(props: SettingsRowProps) {
  const rest = omit(props, "class", "as", "interactive", "detail", "chevron", "size", "children");
  const Tag = dynamic(() => props.as ?? (props.interactive ? "button" : "div"));
  return (
    <Tag
      data-slot="settings-row"
      data-size={props.size ?? "default"}
      type={props.interactive && !props.as ? "button" : undefined}
      class={cn(
        "flex min-h-14 flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 not-first:border-t not-first:border-border",
        props.size === "sm" && "min-h-10 gap-x-4 gap-y-1.5 py-2",
        props.interactive &&
          "w-full cursor-pointer flex-nowrap gap-x-3 text-start text-inherit outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-foreground/8 [-webkit-tap-highlight-color:transparent]",
        props.class,
      )}
      {...rest}
    >
      {props.children}
      <Show when={props.interactive}>
        <Show when={props.detail}>
          <span data-slot="settings-row-detail" class="min-w-0 shrink truncate text-ui text-muted-foreground">
            {props.detail}
          </span>
        </Show>
        <Show when={props.chevron !== false}>
          <ChevronRightIcon data-slot="settings-row-chevron" class="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
        </Show>
      </Show>
    </Tag>
  );
}

export type SettingsRowLinkProps = Omit<SettingsRowProps, "interactive"> & {
  /** Shows an external-link icon instead of the chevron, for pages that leave the app. */
  external?: boolean;
  download?: string | boolean;
};

/**
 * An interactive `SettingsRow` that renders a link and takes every anchor attribute. `target="_blank"`
 * without `rel` gets `rel="noopener noreferrer"`. Pass `as` for a router link.
 */
export function SettingsRowLink(props: SettingsRowLinkProps) {
  const rest = omit(props, "as", "external", "chevron", "detail", "rel", "children");
  return (
    <SettingsRow
      interactive
      as={props.as ?? "a"}
      rel={props.rel ?? (props.target === "_blank" ? "noopener noreferrer" : undefined)}
      detail={props.external ? undefined : props.detail}
      chevron={props.external ? false : props.chevron}
      {...rest}
    >
      {props.children}
      <Show when={props.external}>
        <Show when={props.detail}>
          <span data-slot="settings-row-detail" class="min-w-0 shrink truncate text-ui text-muted-foreground">
            {props.detail}
          </span>
        </Show>
        <ExternalLinkIcon data-slot="settings-row-external" class="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100" />
      </Show>
    </SettingsRow>
  );
}

export function SettingsRowText(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="settings-row-text" class={cn("flex min-w-0 flex-1 basis-56 flex-col gap-0.5", props.class)} {...rest} />;
}

export function SettingsRowTitle(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="settings-row-title" class={cn("text-ui font-medium", props.class)} {...rest} />;
}

export function SettingsRowDescription(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="settings-row-description" class={cn("text-ui-sm text-pretty text-muted-foreground", props.class)} {...rest} />;
}

/** Holds the row's control(s); stays at its natural width. */
export function SettingsRowControl(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="settings-row-control" class={cn("flex shrink-0 items-center gap-2", props.class)} {...rest} />;
}

/** A band under the rows for a note and the Save / Cancel actions. */
export function SettingsGroupFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="settings-group-footer"
      class={cn(
        "flex min-h-12 flex-wrap items-center justify-end gap-2 border-t border-border bg-muted px-4 py-2.5 text-ui-sm text-muted-foreground has-data-[slot=settings-footer-note]:justify-between",
        props.class,
      )}
      {...rest}
    />
  );
}

export function SettingsFooterNote(props: JSX.HTMLAttributes<HTMLParagraphElement>) {
  const rest = omit(props, "class");
  return <p data-slot="settings-footer-note" class={cn("min-w-0 text-ui-sm text-muted-foreground", props.class)} {...rest} />;
}

/** Vertical list of settings pages (a horizontal, scrolling strip below `md`). */
export function SettingsNav(props: JSX.HTMLAttributes<HTMLElement>) {
  const rest = omit(props, "class");
  return (
    <nav
      data-slot="settings-nav"
      class={cn("flex min-w-0 gap-0.5 overflow-x-auto scrollbar-none max-md:-mx-1 max-md:px-1 md:flex-col md:overflow-visible", props.class)}
      {...rest}
    />
  );
}

export type SettingsNavItemProps = JSX.AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** Render as another element, e.g. your router's link. */
  as?: ValidComponent;
  isActive?: boolean;
  icon?: JSX.Element;
};

/** A page link. Selected items take a neutral fill. */
export function SettingsNavItem(props: SettingsNavItemProps) {
  const rest = omit(props, "class", "as", "isActive", "icon", "children");
  const Tag = dynamic(() => props.as ?? "a");
  return (
    <Tag
      data-slot="settings-nav-item"
      aria-current={props.isActive ? "page" : undefined}
      class={cn(
        "flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-ui whitespace-nowrap text-foreground/80 outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4 [&_svg]:shrink-0",
        props.isActive && "bg-foreground/6 text-foreground hover:bg-foreground/6",
        props.class,
      )}
      {...rest}
    >
      <Show when={props.icon}>
        <span aria-hidden="true" class={cn("flex text-muted-foreground", props.isActive && "text-foreground")}>
          {props.icon}
        </span>
      </Show>
      {props.children}
    </Tag>
  );
}
