import type { JSX } from "@solidjs/web";
import { For, Show, omit } from "solid-js";
import { cn } from "../lib/utils";
import { BrandIcon, type BrandIconSource } from "./brand-icon";
import { useFormatLocale } from "./locale-provider";

export type AgentTool = {
  name: string;
  /** Any component that renders an `<svg>`, or a light and dark pair. The name's first letter without it. */
  icon?: BrandIconSource;
};

export type ToolStackProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> & {
  tools: readonly AgentTool[];
  /** How many show before the rest becomes "+N". Default 3. */
  max?: number;
};

/** One tool's mark in a small tile. Decorative: write the name beside it, or use `ToolStack`. */
export function ToolMark(props: { tool: AgentTool; class?: string }) {
  return (
    <span
      data-slot="tool-mark"
      aria-hidden="true"
      class={cn(
        "inline-flex size-5 shrink-0 items-center justify-center rounded-sm bg-card text-ui-2xs font-semibold text-foreground uppercase shadow-raised",
        props.class,
      )}
    >
      <Show when={props.tool.icon} fallback={Array.from(props.tool.name.trim())[0]}>
        {(icon) => <BrandIcon icon={icon()} size={12} />}
      </Show>
    </span>
  );
}

/** The tools an agent can use, as overlapping marks. Reads as one image that names them all. */
export function ToolStack(props: ToolStackProps) {
  const locale = useFormatLocale();
  const rest = omit(props, "class", "tools", "max");
  const max = () => Math.max(1, Math.floor(props.max ?? 3));
  const more = () => Math.max(0, props.tools.length - max());
  return (
    <Show when={props.tools.length}>
      <span
        data-slot="tool-stack"
        role="img"
        aria-label={new Intl.ListFormat(locale(), { type: "unit" }).format(
          props.tools.map((t) => t.name),
        )}
        class={cn("inline-flex items-center -space-x-1", props.class)}
        {...rest}
      >
        <For each={props.tools.slice(0, max())}>{(tool) => <ToolMark tool={tool} />}</For>
        <Show when={more()}>
          <span class="ps-2 text-ui-xs text-muted-foreground tabular-nums">
            +{new Intl.NumberFormat(locale()).format(more())}
          </span>
        </Show>
      </span>
    </Show>
  );
}
