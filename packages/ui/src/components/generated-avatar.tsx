import type { JSX } from "@solidjs/web";
import { createMemo, omit } from "solid-js";
import { blobatar, traits, type BlobatarOptions, type Palette, type TraitOverrides } from "blobatar";
import {
  happy,
  idle,
  love,
  mad,
  sad,
  scared,
  shy,
  sick,
  sleepy,
  smug,
  surprised,
  thinking,
  unsure,
  wink,
  type Expression,
} from "blobatar/expression";
import { cn } from "../lib/utils";
import { Avatar, type AvatarProps } from "./avatar";

/*
 * Deterministic geometric avatars from a seed. The same seed draws the same figure on the server and
 * the client alike; nothing is fetched.
 *
 *   <GeneratedAvatar seed={user.id} title={user.name} />
 */

export type AvatarSilhouette = "round" | "organic" | "boxy" | "capsule" | "nub" | "cloud" | "droplet" | "hexagon" | "sun" | "triangle";
export type AvatarTone = "pastel" | "pale" | "mid" | "deep" | "bright" | "ink";
export type AvatarExpression =
  | "idle"
  | "happy"
  | "sad"
  | "mad"
  | "surprised"
  | "wink"
  | "sleepy"
  | "smug"
  | "unsure"
  | "scared"
  | "love"
  | "shy"
  | "sick"
  | "thinking";
export type AvatarBackdrop = "none" | "square" | "circle" | "squircle";
export type AvatarColors = Partial<Record<"background" | "head" | "eye", string>>;
export type AvatarOptionItem<T extends string = string> = { value: T; label: string };

export type ResolvedAvatarTraits = {
  silhouette: AvatarSilhouette;
  tone: AvatarTone;
  hue: number;
  expression: AvatarExpression | "custom";
  background: AvatarBackdrop;
};

export type GeneratedAvatarOptions = {
  /** Any stable string, such as a user id, email, or username. */
  seed: string;
  /** Pins one of the ten silhouettes. Omitting lets the seed pick. */
  silhouette?: AvatarSilhouette;
  /** An expression by name, or an expression value imported from `blobatar/expression`. */
  expression?: AvatarExpression | Expression;
  /** `none` leaves the SVG transparent; `square`, `circle`, or `squircle` adds a contrast-checked plate; any CSS colour fills a square plate. */
  background?: AvatarBackdrop | "transparent" | (string & {});
  /** Locks hue in degrees (0–360) while keeping silhouette and proportions from the seed. */
  hue?: number;
  /** Locks the tone swatch, or a 0–0.999 ramp position. */
  tone?: AvatarTone | number;
  /** Explicit colours for `background`, `head`, or `eye`. Overridden slots skip the contrast adjustments. */
  colors?: AvatarColors;
  /** Low-level 0–1 trait overrides passed straight through. */
  traits?: TraitOverrides;
  /** Enforces minimum contrast (4.5:1 eyes on body). Default true. */
  contrast?: boolean;
  /** Applies Unicode NFC + trim + lowercase to `seed`. Default true. */
  normalize?: boolean;
};

const VIEWBOX = "0 0 100 100";

// Bands over the 0–1 trait ramps: `edge` ends the band, `value` is its middle (used to pin it).
const SILHOUETTES: readonly { name: AvatarSilhouette; edge: number; value: number; label: string }[] = [
  { name: "round", edge: 0.22, value: 0.11, label: "Round" },
  { name: "organic", edge: 0.48, value: 0.35, label: "Organic" },
  { name: "boxy", edge: 0.6, value: 0.54, label: "Boxy" },
  { name: "capsule", edge: 0.7, value: 0.65, label: "Capsule" },
  { name: "nub", edge: 0.79, value: 0.745, label: "Nub" },
  { name: "cloud", edge: 0.86, value: 0.825, label: "Cloud" },
  { name: "droplet", edge: 0.915, value: 0.8875, label: "Droplet" },
  { name: "hexagon", edge: 0.95, value: 0.9325, label: "Hexagon" },
  { name: "sun", edge: 0.98, value: 0.965, label: "Sun" },
  { name: "triangle", edge: 1, value: 0.99, label: "Triangle" },
];
const TONES: readonly { name: AvatarTone; edge: number; value: number; label: string }[] = [
  { name: "pastel", edge: 0.2, value: 0.1, label: "Pastel" },
  { name: "pale", edge: 0.36, value: 0.28, label: "Pale" },
  { name: "mid", edge: 0.62, value: 0.49, label: "Mid" },
  { name: "deep", edge: 0.8, value: 0.71, label: "Deep" },
  { name: "bright", edge: 0.93, value: 0.865, label: "Bright" },
  { name: "ink", edge: 1, value: 0.965, label: "Ink" },
];
const EXPRESSIONS: readonly { name: AvatarExpression; value: Expression; label: string }[] = [
  { name: "idle", value: idle, label: "Idle" },
  { name: "happy", value: happy, label: "Happy" },
  { name: "sad", value: sad, label: "Sad" },
  { name: "mad", value: mad, label: "Mad" },
  { name: "surprised", value: surprised, label: "Surprised" },
  { name: "wink", value: wink, label: "Wink" },
  { name: "sleepy", value: sleepy, label: "Sleepy" },
  { name: "smug", value: smug, label: "Smug" },
  { name: "unsure", value: unsure, label: "Unsure" },
  { name: "scared", value: scared, label: "Scared" },
  { name: "love", value: love, label: "Love" },
  { name: "shy", value: shy, label: "Shy" },
  { name: "sick", value: sick, label: "Sick" },
  { name: "thinking", value: thinking, label: "Thinking" },
];

const silhouetteFromRatio = (v: number) => (SILHOUETTES.find((b) => v < b.edge) ?? SILHOUETTES[0]!).name;
const toneFromRatio = (v: number) => (TONES.find((b) => v < b.edge) ?? TONES[0]!).name;
const toneValue = (tone: AvatarTone | number) =>
  typeof tone === "number" ? Math.min(0.999, Math.max(0, tone)) : (TONES.find((b) => b.name === tone)?.value ?? 0.1);
const normalizeColor = (value: string) => (/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value) ? `#${value}` : value);

/** Silhouette options in order, for building your own pickers. */
export const getAvatarSilhouettes = (): AvatarOptionItem<AvatarSilhouette>[] => SILHOUETTES.map((b) => ({ value: b.name, label: b.label }));
/** Expression options in order. */
export const getAvatarExpressions = (): AvatarOptionItem<AvatarExpression>[] => EXPRESSIONS.map((e) => ({ value: e.name, label: e.label }));
/** Tone options from pastel to ink. */
export const getAvatarTones = (): AvatarOptionItem<AvatarTone>[] => TONES.map((b) => ({ value: b.name, label: b.label }));
/** Backdrop options. */
export const getAvatarBackdrops = (): AvatarOptionItem<AvatarBackdrop>[] => [
  { value: "none", label: "None" },
  { value: "squircle", label: "Squircle" },
  { value: "circle", label: "Circle" },
  { value: "square", label: "Square" },
];

function toRendererOptions(o: GeneratedAvatarOptions) {
  const merged: TraitOverrides | undefined =
    o.silhouette || o.traits ? { ...o.traits, ...(o.silhouette ? { shape: SILHOUETTES.find((b) => b.name === o.silhouette)!.value } : {}) } : undefined;
  let background: BlobatarOptions["background"] = false;
  let backdrop: AvatarBackdrop = "none";
  const palette: Palette = {};
  if (o.background === "square" || o.background === "circle" || o.background === "squircle") {
    background = backdrop = o.background as Exclude<AvatarBackdrop, "none">;
  } else if (o.background && o.background !== "none" && o.background !== "transparent") {
    background = backdrop = "square";
    palette.bg = normalizeColor(o.background);
  } else if (o.background === undefined && o.colors?.background) {
    background = backdrop = "square";
  }
  if (o.colors?.background) palette.bg = normalizeColor(o.colors.background);
  if (o.colors?.head) palette.head = normalizeColor(o.colors.head);
  if (o.colors?.eye) palette.eye = normalizeColor(o.colors.eye);

  let expressionName: AvatarExpression | "custom" = "idle";
  let expression: Expression | undefined;
  if (typeof o.expression === "string") {
    expressionName = o.expression;
    expression = o.expression === "idle" ? undefined : EXPRESSIONS.find((e) => e.name === o.expression)?.value;
  } else if (o.expression) {
    expressionName = EXPRESSIONS.find((e) => e.value === o.expression)?.name ?? "custom";
    expression = o.expression;
  }

  const renderer: BlobatarOptions = {
    background,
    ...(Object.keys(palette).length ? { palette } : {}),
    ...(o.hue !== undefined ? { hue: o.hue } : {}),
    ...(o.tone !== undefined ? { tone: toneValue(o.tone) } : {}),
    ...(merged ? { traits: merged } : {}),
    ...(expression ? { expression } : {}),
    ...(o.contrast !== undefined ? { contrast: o.contrast } : {}),
    ...(o.normalize !== undefined ? { normalize: o.normalize } : {}),
  };
  return { renderer, backdrop, expressionName, merged };
}

/** The silhouette, tone, hue, expression and backdrop the seed and overrides resolve to. */
export function resolveAvatarTraits(o: GeneratedAvatarOptions): ResolvedAvatarTraits {
  const { backdrop, expressionName, merged } = toRendererOptions(o);
  const t = traits(o.seed, o.normalize ?? true, merged);
  return {
    silhouette: o.silhouette ?? silhouetteFromRatio(t("shape")),
    tone: toneFromRatio(o.tone !== undefined ? toneValue(o.tone) : t("tone")),
    hue: o.hue !== undefined ? Math.round(o.hue) : Math.round(t.num("hue", 0, 360)) % 360,
    expression: expressionName,
    background: backdrop,
  };
}

/**
 * Framework-free builder: the resolved traits, the inner SVG markup and viewBox, plus
 * `toString(size?)` and `toDataUri(size?)` for downloads or an `<img>`.
 */
export function createGeneratedAvatar(o: GeneratedAvatarOptions) {
  const { renderer } = toRendererOptions(o);
  // The output is pure geometry with no defs or ids, so only the outer <svg> needs stripping.
  const content = blobatar(o.seed, renderer).replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  const toString = (size = 256) => blobatar(o.seed, { ...renderer, size });
  return {
    resolved: resolveAvatarTraits(o),
    viewBox: VIEWBOX,
    content,
    toString,
    toDataUri: (size?: number) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(toString(size))}`,
  };
}

const OPTION_KEYS = ["seed", "silhouette", "expression", "background", "hue", "tone", "colors", "traits", "contrast", "normalize"] as const;
const escapeText = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export type GeneratedAvatarImageProps = GeneratedAvatarOptions &
  Omit<JSX.SvgSVGAttributes<SVGSVGElement>, "children" | "innerHTML"> & {
    /** Accessible name. Without it the avatar is decorative (`aria-hidden`), for use next to a visible name. */
    title?: string;
  };

/** Just the drawing, as a bare `<svg>` that fills its box. Use it inside your own frame. */
export function GeneratedAvatarImage(props: GeneratedAvatarImageProps) {
  const rest = omit(props, ...OPTION_KEYS, "title", "class");
  const avatar = createMemo(() =>
    createGeneratedAvatar({
      seed: props.seed,
      silhouette: props.silhouette,
      expression: props.expression,
      background: props.background,
      hue: props.hue,
      tone: props.tone,
      colors: props.colors,
      traits: props.traits,
      contrast: props.contrast,
      normalize: props.normalize,
    }),
  );
  return (
    <svg
      data-slot="generated-avatar"
      data-silhouette={avatar().resolved.silhouette}
      viewBox={avatar().viewBox}
      fill="none"
      role={props.title ? "img" : undefined}
      aria-hidden={props.title ? undefined : "true"}
      aria-label={props.title}
      class={cn("size-full overflow-hidden rounded-[inherit]", props.class)}
      innerHTML={(props.title ? `<title>${escapeText(props.title)}</title>` : "") + avatar().content}
      {...rest}
    />
  );
}

export type GeneratedAvatarProps = GeneratedAvatarOptions &
  Omit<AvatarProps, "size" | "name" | "src" | "kind" | "seed" | "working"> & {
    /** An `Avatar` size, or a pixel size for big previews. */
    size?: AvatarProps["size"] | number;
    /** Accessible name. Without it the avatar is decorative. */
    title?: string;
  };

/** A generated avatar inside an `Avatar` frame. Children (e.g. `AvatarStatus`) render on top. */
export function GeneratedAvatar(props: GeneratedAvatarProps) {
  const rest = omit(props, ...OPTION_KEYS, "size", "title", "style", "children");
  const pixels = () => (typeof props.size === "number" ? props.size : undefined);
  return (
    <Avatar
      size={pixels() ? undefined : (props.size as AvatarProps["size"])}
      style={pixels() ? { width: `${pixels()}px`, height: `${pixels()}px`, ...(typeof props.style === "object" ? props.style : {}) } : props.style}
      {...rest}
    >
      <GeneratedAvatarImage
        seed={props.seed}
        silhouette={props.silhouette}
        expression={props.expression}
        background={props.background}
        hue={props.hue}
        tone={props.tone}
        colors={props.colors}
        traits={props.traits}
        contrast={props.contrast}
        normalize={props.normalize}
        title={props.title}
      />
      {props.children}
    </Avatar>
  );
}
