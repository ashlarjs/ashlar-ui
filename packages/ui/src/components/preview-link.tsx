import type { JSX } from "@solidjs/web";
import { Match, Show, Switch, createSignal, omit } from "solid-js";
import { HoverCard, HoverCardContent, HoverCardTrigger, type HoverCardProps } from "./hover-card";
import { Skeleton, SkeletonGroup } from "./skeleton";
import { cn, type KobalteAttrs } from "../lib/utils";

/*
 * A link that shows a preview of the page it points to while it is hovered or focused: an image,
 * the site, the title and a line of description. Give the preview directly, or a `load` function
 * that fetches it (from your own server or metadata endpoint); it runs once per URL, when the
 * card first opens, and a skeleton holds the card's shape meanwhile.
 *
 *   <PreviewLink href="https://example.com/post" load={fetchPreview}>the launch post</PreviewLink>
 *
 * Nothing is fetched from third parties for you: browsers can't read other sites' metadata
 * directly, so `load` usually calls an endpoint of yours that does.
 */

export type LinkPreview = {
  title?: string;
  description?: string;
  /** Image URL, shown at the 1.91:1 ratio of social cards. */
  image?: string;
  /** Alt text for the image; empty by default, as the title already names the page. */
  imageAlt?: string;
  /** Site name; the link's host is shown when it is missing. */
  site?: string;
  /** Small site icon URL. */
  icon?: string;
};

export type PreviewLinkProps = Omit<KobalteAttrs<JSX.AnchorHTMLAttributes<HTMLAnchorElement>>, "href"> &
  Pick<HoverCardProps, "openDelay" | "closeDelay" | "side" | "align" | "disabled"> & {
    href: string;
    /** The preview, when you already have it. */
    preview?: LinkPreview;
    /** Fetches the preview; called once per URL and cached. Reject or return null for "no preview". */
    load?: (href: string) => Promise<LinkPreview | null | undefined>;
    /** Classes for the card. */
    cardClass?: string;
  };

const cache = new Map<string, Promise<LinkPreview | null>>();

const hostOf = (href: string) => {
  try {
    return new URL(href, typeof location === "undefined" ? "https://localhost" : location.href).host.replace(/^www\./, "");
  } catch {
    return href;
  }
};

export function PreviewLink(props: PreviewLinkProps) {
  const rest = omit(props, "href", "preview", "load", "cardClass", "openDelay", "closeDelay", "side", "align", "disabled", "children");
  const [loaded, setLoaded] = createSignal<LinkPreview | null | undefined>(undefined, { ownedWrite: true });
  const [state, setState] = createSignal<"idle" | "loading" | "done">("idle", { ownedWrite: true });

  const fetchPreview = () => {
    if (props.preview || !props.load || state() !== "idle") return;
    const href = props.href;
    let pending = cache.get(href);
    if (!pending) {
      pending = props.load(href).then(
        (p) => p ?? null,
        () => null,
      );
      cache.set(href, pending);
    }
    setState("loading");
    pending.then((p) => {
      if (props.href !== href) return;
      setLoaded(p);
      setState("done");
    });
  };

  const data = () => props.preview ?? loaded();
  const site = () => data()?.site ?? hostOf(props.href);

  return (
    <HoverCard
      openDelay={props.openDelay ?? 500}
      closeDelay={props.closeDelay}
      side={props.side}
      align={props.align ?? "start"}
      disabled={props.disabled}
      onOpenChange={(open) => open && fetchPreview()}
    >
      <HoverCardTrigger href={props.href} data-slot="preview-link" {...rest}>
        {props.children}
      </HoverCardTrigger>
      <HoverCardContent data-slot="preview-link-card" class={cn("w-80 gap-0 overflow-hidden p-0", props.cardClass)}>
        <Switch>
          <Match when={!props.preview && state() === "loading"}>
            <SkeletonGroup label="Loading preview" class="flex flex-col">
              <Skeleton class="aspect-[1.91/1] w-full rounded-none" />
              {/* Mirrors the loaded layout (site, title, two lines of description) so nothing jumps. */}
              <div class="flex flex-col gap-1 p-3">
                <div class="text-ui-xs">
                  <Skeleton line class="h-[0.75em] w-24" />
                </div>
                <div class="text-ui">
                  <Skeleton line class="h-[0.75em] w-4/5" />
                </div>
                <div class="flex flex-col text-ui-sm">
                  <Skeleton line class="h-[0.75em] w-full" />
                  <Skeleton line class="h-[0.75em] w-3/5" />
                </div>
              </div>
            </SkeletonGroup>
          </Match>
          <Match when={true}>
            <Show when={data()?.image}>
              {(src) => <PreviewImage src={src()} alt={data()?.imageAlt ?? ""} />}
            </Show>
            <div class="flex min-w-0 flex-col gap-1 p-3">
              <div class="flex min-w-0 items-center gap-1.5 text-ui-xs text-muted-foreground">
                <Show when={data()?.icon}>
                  {(icon) => <img src={icon()} alt="" class="size-3.5 shrink-0 rounded-xs" loading="lazy" />}
                </Show>
                <span class="truncate">{site()}</span>
              </div>
              <Show
                when={data()?.title}
                fallback={<p class="truncate text-ui-sm text-muted-foreground">{props.href}</p>}
              >
                <p class="line-clamp-2 text-ui font-medium text-pretty">{data()!.title}</p>
              </Show>
              <Show when={data()?.description}>
                <p class="line-clamp-2 text-ui-sm text-muted-foreground text-pretty">{data()!.description}</p>
              </Show>
            </div>
          </Match>
        </Switch>
      </HoverCardContent>
    </HoverCard>
  );
}

/** Holds the card's shape while the image loads, then fades it in; a broken image leaves a quiet panel. */
function PreviewImage(props: { src: string; alt: string }) {
  const [ready, setReady] = createSignal(false, { ownedWrite: true });
  return (
    <div class="aspect-[1.91/1] w-full overflow-hidden bg-muted">
      <img
        src={props.src}
        alt={props.alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setReady(true)}
        onError={() => setReady(false)}
        data-ready={ready() ? "" : undefined}
        class="size-full object-cover opacity-0 transition-opacity duration-standard ease-ash data-ready:opacity-100"
      />
    </div>
  );
}
