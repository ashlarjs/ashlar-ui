/**
 * The AshlarUI mark: three courses of dressed stone in running bond, on a pixel-aligned 32-unit grid.
 * Stones use currentColor; the capstone (top right, the stone still being set) is dimmed in the
 * neutral theme and takes the primary colour once an accent is picked.
 * Source of truth: assets/brand/ashlar-mark.svg.
 */
export function AshlarMark(props: { size?: number; class?: string }) {
  const s = () => props.size ?? 20;
  return (
    <svg width={s()} height={s()} viewBox="0 0 32 32" aria-hidden="true" fill="currentColor" class={props.class}>
      <rect x="2" y="22" width="16" height="8" rx="1.25" />
      <rect x="20" y="22" width="10" height="8" rx="1.25" />
      <rect x="2" y="12" width="8" height="8" rx="1.25" />
      <rect x="12" y="12" width="18" height="8" rx="1.25" />
      <rect x="2" y="2" width="16" height="8" rx="1.25" />
      <rect
        x="20"
        y="2"
        width="10"
        height="8"
        rx="1.25"
        class="opacity-38 transition-[fill,opacity] duration-200 [html[data-accent]:not([data-accent=neutral])_&]:fill-primary [html[data-accent]:not([data-accent=neutral])_&]:opacity-100"
      />
    </svg>
  );
}
