import type { JSX } from "@solidjs/web";
import { type Component, omit, Show } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

/*
 * A third-party logo (GitHub, Figma, your own mark) at icon size, in its own colours or the current
 * text colour. Pass any Solid component that renders an `<svg>`, or a `{ light, dark }` pair that
 * swaps with the theme.
 *
 *   <BrandIcon icon={{ light: GitHubLight, dark: GitHubDark }} title="GitHub" />
 *
 * Without `title` or `aria-label` the mark is decorative (`aria-hidden`), as beside a visible name.
 */

export type BrandSvgComponent = Component<JSX.SvgSVGAttributes<SVGSVGElement>>;
export type BrandIconPair = { light: BrandSvgComponent; dark: BrandSvgComponent };
export type BrandIconSource = BrandSvgComponent | BrandIconPair;

export const brandIconVariants = cva("shrink-0", {
  variants: {
    color: {
      brand: "",
      current: "fill-current [&_[fill]:not([fill='none'])]:fill-current [&_[stroke]:not([stroke='none'])]:stroke-current",
    },
  },
  defaultVariants: { color: "brand" },
});

export type BrandIconProps = Omit<JSX.SvgSVGAttributes<SVGSVGElement>, "children" | "color"> &
  VariantProps<typeof brandIconVariants> & {
    icon: BrandIconSource;
    /** Width and height in px. Default 18. */
    size?: number;
    /** Accessible name; makes the mark an image instead of decoration. */
    title?: string;
    /** Brand name for `data-brand`. */
    name?: string;
  };

function isPair(source: BrandIconSource): source is BrandIconPair {
  return typeof source === "object" && source !== null && "light" in source && "dark" in source;
}

export function BrandIcon(props: BrandIconProps) {
  const rest = omit(props, "icon", "size", "color", "title", "name", "class", "role", "aria-label", "aria-hidden");
  const label = () => props["aria-label"] ?? props.title;
  const shared = (extra: string): JSX.SvgSVGAttributes<SVGSVGElement> => ({
    ...rest,
    width: props.size ?? 18,
    height: props.size ?? 18,
    "data-slot": "brand-icon",
    "data-brand": props.name,
    role: label() ? (props.role ?? "img") : undefined,
    "aria-label": label(),
    "aria-hidden": label() ? undefined : (props["aria-hidden"] ?? "true"),
    class: cn(brandIconVariants({ color: props.color }), extra, props.class),
  });
  // Keyed: a different icon remounts, so each mark is a plain component in JSX.
  return (
    <Show when={props.icon} keyed>
      {(icon) => {
        if (!isPair(icon)) {
          const Icon = icon;
          return <Icon {...shared("")} />;
        }
        const Light = icon.light;
        const Dark = icon.dark;
        return (
          <>
            <Light {...shared("dark:hidden")} />
            <Dark {...shared("hidden dark:block")} />
          </>
        );
      }}
    </Show>
  );
}
