import { Image as KImage } from "@kobalte/core/image";
import type { JSX } from "@solidjs/web";
import { For, Show, children, createContext, createMemo, omit, useContext } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, type KobalteAttrs } from "../lib/utils";
import { useFormatLocale, useLabels } from "./locale-provider";

/*
 * A round (or squircle) picture of a person: an image with an initials fallback, five sizes, an
 * optional status dot, and an overlapping group. Compose AvatarImage and AvatarFallback, or pass
 * `name` and `src` and the avatar derives initials, a stable soft colour and its accessible name.
 * `kind="agent"` draws the agent's own 3×3 pixel mark instead of initials; `working` twinkles it.
 *
 * The root is opaque (`bg-card`) so stacked avatars never show through each other; a 1px inset
 * hairline keeps light photos from melting into the page. Inner layers inherit the corner shape with
 * the radius, or the theme's squircle rule would square off a circle. The status dot sits outside the clip,
 * cut out of the page with a ring in `background`.
 */

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarShape = "circle" | "rounded";
export type AvatarVariant = "default" | "ghost";
/** `default` is an alias of `md` (32px), matching the other components' size names. */
export type AvatarSizeProp = AvatarSize | "default";
export type AvatarStatusValue = "online" | "away" | "busy" | "offline";

const toAvatarSize = (size: AvatarSizeProp): AvatarSize => (size === "default" ? "md" : size);

const AvatarGroupContext = createContext<{ size?: AvatarSize; shape?: AvatarShape; variant?: AvatarVariant } | null>(null);

export const avatarVariants = cva("group/avatar relative inline-flex shrink-0 items-center justify-center align-middle select-none", {
  variants: {
    variant: {
      default:
        "bg-card after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:[corner-shape:inherit]! after:ring-1 after:ring-foreground/8 after:ring-inset",
      ghost: "bg-transparent",
    },
    size: {
      xs: "size-5 text-ui-2xs",
      sm: "size-6 text-ui-2xs",
      md: "size-8 text-ui-sm",
      lg: "size-10 text-ui",
      xl: "size-12 text-ui-lg",
    },
    shape: { circle: "rounded-full", rounded: "" },
  },
  compoundVariants: [
    // Squircle radii scale with the box (~25%) so every size reads as the same shape.
    { shape: "rounded", size: "xs", class: "rounded-sm" },
    { shape: "rounded", size: "sm", class: "rounded-sm" },
    { shape: "rounded", size: "md", class: "rounded-md" },
    { shape: "rounded", size: "lg", class: "rounded-lg" },
    { shape: "rounded", size: "xl", class: "rounded-xl" },
  ],
  defaultVariants: { variant: "default", size: "md", shape: "circle" },
});

/** Eight soft tints for initials, always the same for the same name or seed. */
const HUES = [
  "bg-tag-blue-bg text-tag-blue-text",
  "bg-tag-green-bg text-tag-green-text",
  "bg-tag-orange-bg text-tag-orange-text",
  "bg-tag-pink-bg text-tag-pink-text",
  "bg-tag-purple-bg text-tag-purple-text",
  "bg-tag-red-bg text-tag-red-text",
  "bg-tag-yellow-bg text-tag-yellow-text",
  "bg-tag-brown-bg text-tag-brown-text",
];

function hash(key: string) {
  let h = 7;
  for (const c of key) h = (h * 31 + c.codePointAt(0)!) >>> 0;
  return h;
}

type Segmenter = { segment: (text: string) => Iterable<{ segment: string }> };
let segmenter: Segmenter | null | undefined;
/** Whole characters: accents, emoji with skin tones and flags stay one. */
function graphemes(text: string): string[] {
  if (segmenter === undefined) {
    const S = (Intl as unknown as { Segmenter?: new (locale?: string, options?: { granularity: string }) => Segmenter }).Segmenter;
    segmenter = S ? new S(undefined, { granularity: "grapheme" }) : null;
  }
  return segmenter ? Array.from(segmenter.segment(text), (s) => s.segment) : Array.from(text);
}
const LETTER = /[\p{L}\p{N}]/u;
const EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u;
/** "III", "Jr." and the like close a name but don't make an initial. */
const SUFFIX = /^(jr|sr|ii|iii|iv|vi|phd|md|esq)\.?$/i;

/** Initials from the first and last word: "Mara Lindqvist" → ML, "Cher" → C, "(Ana) Ruiz" → AR. */
export function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "";
  const lead = graphemes(words[0]!)[0];
  if (lead && EMOJI.test(lead) && !LETTER.test(lead)) return lead;
  const firsts = words
    .filter((w, i, all) => !(i > 0 && i === all.length - 1 && SUFFIX.test(w)))
    .map((w) => graphemes(w).find((g) => LETTER.test(g)))
    .filter((g): g is string => !!g);
  if (!firsts.length) return lead ?? "";
  const pair = firsts.length > 1 ? firsts[0]! + firsts[firsts.length - 1]! : firsts[0]!;
  return pair.toLocaleUpperCase();
}

/** An agent's own 3×3 pattern, mirrored left to right, from its id; never fewer than five squares. */
function pattern(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  for (let k = 0; k < 64; k++) {
    const bits = (h >> (k % 26)) & 63;
    const cells = [0, 1, 2].flatMap((r) => {
      const a = (bits >> (r * 2)) & 1;
      const b = (bits >> (r * 2 + 1)) & 1;
      return [a, b, a];
    });
    if (cells.filter(Boolean).length >= 5) return cells;
    h = (h * 1103515245 + 12345) >>> 0;
  }
  return [1, 0, 1, 0, 1, 0, 1, 0, 1];
}
/** Twinkle order of the mark: a diagonal wave from the top-left. */
const WAVE = [0, 120, 240, 120, 240, 360, 240, 360, 480];

function MarkCell(props: { on: boolean; delay: number; working?: boolean }) {
  return (
    <i
      class={cn("rounded-[1px] bg-current", !props.on && "opacity-0", props.working && props.on && "animate-twinkle")}
      style={{ "animation-delay": `${props.delay}ms` }}
    />
  );
}

function AgentMark(props: { seed: string; working?: boolean }) {
  return (
    <span data-slot="avatar-mark" aria-hidden="true" class="grid size-[56%] grid-cols-3 gap-[8%]">
      <For each={pattern(props.seed)}>{(on, i) => <MarkCell on={!!on} delay={WAVE[i()]!} working={props.working} />}</For>
    </span>
  );
}

const STATUS_LABEL: Record<AvatarStatusValue, string> = { online: "online", away: "away", busy: "busy", offline: "offline" };

export type AvatarProps = KobalteAttrs<JSX.HTMLAttributes<HTMLSpanElement>> &
  Omit<VariantProps<typeof avatarVariants>, "size"> & {
    size?: AvatarSizeProp | null;
    /** Who it is: initials, the accessible name and the tint come from it. */
    name?: string;
    /** The picture. Initials show while it loads and stay when it fails. */
    src?: string;
    /** A presence dot, also added to the accessible name ("Mara Lindqvist, online"). */
    status?: AvatarStatusValue;
    /** `agent` draws a 3×3 pixel mark from `seed` instead of initials. */
    kind?: "person" | "agent";
    /** What the tint and an agent's mark come from. Pass a stable id so a rename keeps them. Default `name`. */
    seed?: string;
    /** Agent only: the mark twinkles in a diagonal wave while it works. Still under reduced motion. */
    working?: boolean;
    /** Delay in ms before the fallback shows, to avoid a flash on fast loads. */
    fallbackDelay?: number;
  };

export function Avatar(props: AvatarProps) {
  const rest = omit(props, "class", "size", "shape", "variant", "name", "src", "status", "kind", "seed", "working", "fallbackDelay", "children", "aria-label");
  const group = useContext(AvatarGroupContext);
  const size = () => toAvatarSize(props.size ?? group?.size ?? "md");
  const shape = () => props.shape ?? group?.shape ?? (props.kind === "agent" ? "rounded" : "circle");
  const variant = () => props.variant ?? group?.variant ?? "default";
  const key = () => (props.seed ?? props.name ?? "").trim();
  const shorthand = () => props.name !== undefined || props.src !== undefined || props.kind === "agent";
  const label = () =>
    props["aria-label"] ?? (props.name?.trim() ? (props.status ? `${props.name.trim()}, ${STATUS_LABEL[props.status]}` : props.name.trim()) : undefined);
  return (
    <KImage
      data-slot="avatar"
      data-variant={variant()}
      data-size={size()}
      data-shape={shape()}
      data-kind={props.kind ?? "person"}
      role={shorthand() && label() ? "img" : undefined}
      aria-label={shorthand() ? label() : props["aria-label"]}
      fallbackDelay={props.fallbackDelay}
      class={cn(avatarVariants({ variant: variant(), size: size(), shape: shape() }), props.class)}
      {...rest}
    >
      <Show when={shorthand()} fallback={props.children}>
        <Show when={props.src}>
          <AvatarImage src={props.src} alt="" />
        </Show>
        <AvatarFallback class={props.kind === "agent" ? "bg-card text-foreground" : key() ? HUES[hash(key()) % HUES.length] : undefined}>
          <Show
            when={props.kind === "agent"}
            fallback={
              <Show when={initialsOf(props.name ?? "")} fallback={<PersonGlyph />}>
                {(text) => <span dir="auto">{text()}</span>}
              </Show>
            }
          >
            <AgentMark seed={key() || "agent"} working={props.working} />
          </Show>
        </AvatarFallback>
        <Show when={props.status}>{(s) => <AvatarStatus status={s()} />}</Show>
        {props.children}
      </Show>
    </KImage>
  );
}

function PersonGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export function AvatarImage(props: KobalteAttrs<Omit<JSX.ImgHTMLAttributes<HTMLImageElement>, "src">> & { src?: string }) {
  const rest = omit(props, "class");
  return (
    <KImage.Img
      data-slot="avatar-image"
      draggable={false}
      class={cn("size-full rounded-[inherit] [corner-shape:inherit]! object-cover animate-in fade-in-0 duration-standard motion-reduce:animate-none", props.class)}
      {...rest}
    />
  );
}

/** Shown while the image loads or when it fails: initials or an icon. */
export function AvatarFallback(props: KobalteAttrs<JSX.HTMLAttributes<HTMLSpanElement>>) {
  const rest = omit(props, "class");
  return (
    <KImage.Fallback
      data-slot="avatar-fallback"
      class={cn(
        "flex size-full items-center justify-center rounded-[inherit] [corner-shape:inherit]! bg-secondary font-medium text-muted-foreground uppercase group-data-[variant=ghost]/avatar:bg-transparent [&_svg]:size-[55%]",
        props.class,
      )}
      {...rest}
    />
  );
}

const avatarStatusVariants = cva(
  "pointer-events-none absolute z-10 rounded-full ring-2 ring-background group-data-[shape=rounded]/avatar:-end-0.5 group-data-[shape=rounded]/avatar:-bottom-0.5 group-data-[shape=circle]/avatar:end-0 group-data-[shape=circle]/avatar:bottom-0 group-data-[size=lg]/avatar:size-2.5 group-data-[size=md]/avatar:size-2.5 group-data-[size=sm]/avatar:size-2 group-data-[size=xl]/avatar:size-3 group-data-[size=xs]/avatar:size-1.5 group-data-[size=xs]/avatar:ring-[1.5px]",
  {
    variants: {
      status: { online: "bg-success", away: "bg-warning", busy: "bg-destructive", offline: "bg-muted-foreground" },
    },
    defaultVariants: { status: "online" },
  },
);

/** Presence dot at the bottom-end of an `Avatar`; sized from the avatar's `size`. */
export function AvatarStatus(props: JSX.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof avatarStatusVariants> & { label?: string }) {
  const rest = omit(props, "class", "status", "label", "aria-label");
  return (
    <span
      data-slot="avatar-status"
      data-status={props.status ?? "online"}
      role={props.label ? "img" : undefined}
      aria-hidden={props.label ? undefined : "true"}
      aria-label={props["aria-label"] ?? props.label}
      class={cn(avatarStatusVariants({ status: props.status }), props.class)}
      {...rest}
    />
  );
}

const avatarGroupVariants = cva(
  "flex items-center *:data-[slot=avatar]:data-[variant=default]:ring-2 *:data-[slot=avatar]:data-[variant=default]:ring-background",
  {
    variants: {
      size: {
        xs: "-space-x-1 *:data-[slot=avatar]:data-[variant=default]:ring-[1.5px]",
        sm: "-space-x-1.5",
        md: "-space-x-2",
        lg: "-space-x-2.5",
        xl: "-space-x-3",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type AvatarGroupProps = JSX.HTMLAttributes<HTMLDivElement> & {
  size?: AvatarSizeProp;
  shape?: AvatarShape;
  variant?: AvatarVariant;
  /** How many avatars show before the rest becomes a "+N" tile. */
  max?: number;
  /** How many there are in all, when you pass only the first few; "+N" counts from it. */
  total?: number;
};

/** Overlapping stack. Its `size`, `shape` and `variant` become the default for every `Avatar` inside. */
export function AvatarGroup(props: AvatarGroupProps) {
  const locale = useFormatLocale();
  const labels = useLabels("avatar");
  const rest = omit(props, "class", "size", "shape", "variant", "max", "total", "children");
  const size = () => toAvatarSize(props.size ?? "md");
  const resolved = children(() => props.children);
  const items = createMemo(() => resolved.toArray());
  const limit = () => (props.max !== undefined && Number.isFinite(props.max) ? Math.max(1, Math.floor(props.max)) : Infinity);
  const shown = () => items().slice(0, limit());
  const more = () => Math.max(items().length, Math.floor(props.total ?? 0)) - shown().length;
  return (
    <AvatarGroupContext value={{ size: size(), shape: props.shape ?? "circle", variant: props.variant ?? "default" }}>
      <div role="group" data-slot="avatar-group" data-size={size()} data-variant={props.variant ?? "default"} class={cn(avatarGroupVariants({ size: size() }), props.class)} {...rest}>
        {shown()}
        <Show when={more() > 0}>
          <AvatarGroupCount aria-label={labels().more(new Intl.NumberFormat(locale()).format(more()))} role="img">
            {more() > 99 ? "99+" : `+${more()}`}
          </AvatarGroupCount>
        </Show>
      </div>
    </AvatarGroupContext>
  );
}

/** The "+N" tile at the end of a group, drawn as an avatar of the group's size. */
export function AvatarGroupCount(props: AvatarProps) {
  const rest = omit(props, "class", "children");
  return (
    <Avatar class={cn("tabular-nums", props.class)} {...rest}>
      <span data-slot="avatar-group-count" class="flex size-full items-center justify-center rounded-[inherit] [corner-shape:inherit]! bg-secondary font-medium text-muted-foreground">
        {props.children}
      </span>
    </Avatar>
  );
}
