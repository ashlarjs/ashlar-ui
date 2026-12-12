import type { JSX } from "@solidjs/web";
import { For } from "solid-js";
import { BrandIcon, type BrandIconSource } from "@ashlar-ui/ui/components/brand-icon";

// Made-up marks for the demo; pass any brand's SVG component the same way.
const Acme = (p: JSX.SvgSVGAttributes<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" {...p}>
    <rect x="3" y="3" width="18" height="18" rx="5" fill="#f97316" />
    <path d="M8.5 15.5 12 8.5l3.5 7M9.7 13h4.6" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
);
const Northwind = (p: JSX.SvgSVGAttributes<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" {...p}>
    <circle cx="12" cy="12" r="9" fill="#0ea5e9" />
    <path d="M12 5.5 15 12h-6z" fill="#fff" />
    <path d="M12 18.5 9 12h6z" fill="#bae6fd" />
  </svg>
);
const Atlas = (p: JSX.SvgSVGAttributes<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" {...p}>
    <path d="M12 3 21 19H3z" fill="#22c55e" />
    <path d="M12 10.5 16 18H8z" fill="#14532d" />
  </svg>
);
const MonoLight = (p: JSX.SvgSVGAttributes<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" {...p}>
    <rect x="3" y="3" width="18" height="18" rx="9" fill="#18181b" />
    <path d="M8 16V8l4 5 4-5v8" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" />
  </svg>
);
const MonoDark = (p: JSX.SvgSVGAttributes<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" {...p}>
    <rect x="3" y="3" width="18" height="18" rx="9" fill="#fafafa" />
    <path d="M8 16V8l4 5 4-5v8" fill="none" stroke="#18181b" stroke-width="2" stroke-linejoin="round" />
  </svg>
);

export const MARKS: ReadonlyArray<{ name: string; icon: BrandIconSource }> = [
  { name: "Acme", icon: Acme },
  { name: "Northwind", icon: Northwind },
  { name: "Atlas", icon: Atlas },
  { name: "Mono", icon: { light: MonoLight, dark: MonoDark } },
];

export default function BrandIconDemo() {
  return (
    <div class="grid w-full max-w-md grid-cols-2 gap-2 sm:grid-cols-4">
      <For each={MARKS}>
        {(item) => (
          <div class="flex flex-col items-center justify-center gap-2 rounded-lg border bg-card px-2 py-3">
            <BrandIcon icon={item.icon} name={item.name} size={20} />
            <span class="truncate text-ui-xs text-muted-foreground">{item.name}</span>
          </div>
        )}
      </For>
    </div>
  );
}
