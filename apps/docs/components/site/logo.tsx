import type { JSX } from "@solidjs/web";

/** Span. The four independent paths also form assets/brand/ashlar-mark.svg. */
export function AshlarMark(props: { size?: number; class?: string; style?: JSX.CSSProperties }) {
  const size = () => props.size ?? 20;
  return (
    <svg width={size()} height={size()} viewBox="0 0 32 32" aria-hidden="true" fill="currentColor" data-ashlar-mark class={props.class} style={props.style}>
      <path d="M10.75 2h10.5l3 8H7.75Z" />
      <path d="M7 12h8.5l-3 8H4Z" />
      <path d="M18 12h7l3 8H15Z" />
      <path d="M3.25 22h25.5l3 8h-9.5l-1.125-3H10.875L9.75 30H.25Z" />
    </svg>
  );
}
