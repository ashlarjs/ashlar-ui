import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { cn } from "../lib/utils";

/*
 * The top of an app page: optional breadcrumb or eyebrow, the title, one line of description,
 * and the page's actions at the end (they wrap under the title on narrow screens).
 * `size="lg"` is the reading-page header (docs, guides): a larger title and lede, actions aligned
 * with the title. Put the eyebrow and description straight under PageHeader and each takes its own row.
 */
export function PageHeader(props: JSX.HTMLAttributes<HTMLElement> & { size?: "default" | "lg" }) {
  const rest = omit(props, "class", "size");
  const size = () => props.size ?? "default";
  return (
    <header
      data-slot="page-header"
      data-size={size()}
      class={cn("group/page-header flex flex-wrap justify-between gap-x-6", size() === "lg" ? "items-start gap-y-3" : "items-end gap-y-4", props.class)}
      {...rest}
    />
  );
}

export function PageHeaderContent(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="page-header-content" class={cn("flex min-w-0 flex-col gap-1", props.class)} {...rest} />;
}

/** Small line above the title: a breadcrumb, a status or a section name. */
export function PageHeaderEyebrow(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="page-header-eyebrow"
      class={cn(
        "mb-1 flex items-center gap-2 text-ui-sm text-muted-foreground group-data-[size=lg]/page-header:mb-0 group-data-[size=lg]/page-header:basis-full group-data-[size=lg]/page-header:text-ui",
        props.class,
      )}
      {...rest}
    />
  );
}

export function PageHeaderTitle(props: JSX.HTMLAttributes<HTMLHeadingElement>) {
  const rest = omit(props, "class");
  return (
    <h1
      data-slot="page-header-title"
      class={cn("font-heading text-2xl font-semibold icon-bold tracking-tight text-balance group-data-[size=lg]/page-header:text-3xl", props.class)}
      {...rest}
    />
  );
}

export function PageHeaderDescription(props: JSX.HTMLAttributes<HTMLParagraphElement>) {
  const rest = omit(props, "class");
  return (
    <p
      data-slot="page-header-description"
      class={cn(
        "max-w-2xl text-sm text-pretty text-muted-foreground group-data-[size=lg]/page-header:max-w-none group-data-[size=lg]/page-header:basis-full group-data-[size=lg]/page-header:text-lg",
        props.class,
      )}
      {...rest}
    />
  );
}

export function PageHeaderActions(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="page-header-actions" class={cn("flex flex-wrap items-center gap-2 group-data-[size=lg]/page-header:sm:pt-1.5", props.class)} {...rest} />;
}
