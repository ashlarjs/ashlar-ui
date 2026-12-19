import { Resizable as KResizable } from "@kobalte/core/resizable";
import type { JSX } from "@solidjs/web";
import { Show, createSignal, omit, onSettled } from "solid-js";
import { cn, type KobalteAttrs } from "../lib/utils";
import { useLabels } from "./locale-provider";

/*
 * Split panes with draggable dividers, on Kobalte's Resizable (pointer drag, arrow keys, Home and
 * End, Enter folds a collapsible neighbour, role="separator" with values). Sizes are percentages of
 * the group (`24`) or pixel strings (`"240px"`), and a layout can persist under `autoSaveId`.
 */

export type ResizableDirection = "horizontal" | "vertical";
/** A size is a percentage of the group (`24`) or a pixel string (`"240px"`). */
export type ResizableSize = number | `${number}px`;

const toKobalte = (size: ResizableSize | undefined) => (size === undefined ? undefined : typeof size === "number" ? size / 100 : size);

export type ResizablePanelGroupProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "children">> & {
  direction?: ResizableDirection;
  /** Persists sizes in `localStorage["resizable:<autoSaveId>"]`. */
  autoSaveId?: string;
  /** Called with every pane's size in percent, in order, whenever the layout changes. */
  onLayout?: (sizes: number[]) => void;
  /** How far an arrow key moves a handle, in percent. Default 5. */
  keyboardStep?: number;
  children?: JSX.Element;
};

export function ResizablePanelGroup(props: ResizablePanelGroupProps) {
  const rest = omit(props, "class", "direction", "autoSaveId", "onLayout", "keyboardStep", "children");
  const key = () => (props.autoSaveId ? `resizable:${props.autoSaveId}` : null);
  const [sizes, setSizes] = createSignal<number[] | undefined>(undefined);
  let timer: number | undefined;

  onSettled(() => {
    const k = key();
    if (!k) return;
    try {
      const saved = JSON.parse(localStorage.getItem(k) ?? "null") as number[] | null;
      if (Array.isArray(saved) && saved.every((n) => typeof n === "number")) setSizes(saved);
    } catch {
      // Malformed or blocked storage: keep the defaults.
    }
    return () => window.clearTimeout(timer);
  });

  function onSizesChange(next: number[]) {
    setSizes(next);
    // Report and save once a drag or key press settles, not on every frame.
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      props.onLayout?.(next.map((s) => Math.round(s * 1000) / 10));
      const k = key();
      if (k) {
        try {
          localStorage.setItem(k, JSON.stringify(next));
        } catch {
          // Storage full or blocked.
        }
      }
    }, 120);
  }

  return (
    <KResizable
      data-slot="resizable-panel-group"
      data-direction={props.direction ?? "horizontal"}
      orientation={props.direction ?? "horizontal"}
      sizes={sizes()}
      onSizesChange={onSizesChange}
      keyboardDelta={(props.keyboardStep ?? 5) / 100}
      class={cn("size-full min-h-0 min-w-0 overflow-hidden has-data-dragging:select-none", props.class)}
      {...rest}
    >
      {props.children}
    </KResizable>
  );
}

export type ResizablePanelProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLDivElement>, "onResize">> & {
  /** Stable id, used for `aria-controls` on the handle. */
  id?: string;
  /** Initial size; panels without one share the remaining space. */
  defaultSize?: ResizableSize;
  minSize?: ResizableSize;
  maxSize?: ResizableSize;
  /** Dragging well past `minSize` (or Enter on the handle) snaps the panel to `collapsedSize`. */
  collapsible?: boolean;
  collapsedSize?: ResizableSize;
  onCollapsedChange?: (collapsed: boolean) => void;
};

export function ResizablePanel(props: ResizablePanelProps) {
  const rest = omit(props, "class", "id", "defaultSize", "minSize", "maxSize", "collapsible", "collapsedSize", "onCollapsedChange");
  return (
    <KResizable.Panel
      id={props.id}
      panelId={props.id}
      data-slot="resizable-panel"
      initialSize={toKobalte(props.defaultSize)}
      minSize={toKobalte(props.minSize) ?? 0}
      maxSize={toKobalte(props.maxSize) ?? 1}
      collapsible={props.collapsible}
      collapsedSize={toKobalte(props.collapsedSize)}
      onCollapse={() => props.onCollapsedChange?.(true)}
      onExpand={() => props.onCollapsedChange?.(false)}
      class={cn("relative min-h-0 min-w-0 overflow-hidden", props.class)}
      {...rest}
    />
  );
}

export type ResizableHandleProps = KobalteAttrs<Omit<JSX.HTMLAttributes<HTMLButtonElement>, "children" | "onKeyDown" | "onKeyUp" | "role" | "tabindex">> & {
  /** `line`: 1px hairline (default). `hidden`: no line at rest (a sidebar edge); the guide still shows on hover and drag. */
  variant?: "line" | "hidden";
  /** Show a small grip in the middle of the divider. */
  withHandle?: boolean;
};

/**
 * The divider between two panels: a 1px hairline with a wider hit area that firms up while hovered,
 * focused or dragged. Name it with `aria-label` ("Resize the runs list").
 */
export function ResizableHandle(props: ResizableHandleProps) {
  const labels = useLabels("resizable");
  const rest = omit(props, "class", "variant", "withHandle", "aria-label");
  return (
    <KResizable.Handle
      data-slot="resizable-handle"
      data-variant={props.variant ?? "line"}
      aria-label={props["aria-label"] ?? labels().resize}
      class={cn(
        "group/handle relative z-10 flex shrink-0 touch-none items-center justify-center border-0 bg-border p-0 outline-none select-none data-[variant=hidden]:bg-transparent",
        "data-[orientation=horizontal]:w-px data-[orientation=horizontal]:cursor-col-resize data-[orientation=vertical]:h-px data-[orientation=vertical]:cursor-row-resize",
        // Wide invisible hit area around the hairline (24px on touch screens).
        "after:absolute after:content-['']",
        "data-[orientation=horizontal]:after:inset-y-0 data-[orientation=horizontal]:after:-inset-x-1.5 pointer-coarse:data-[orientation=horizontal]:after:-inset-x-3",
        "data-[orientation=vertical]:after:inset-x-0 data-[orientation=vertical]:after:-inset-y-1.5 pointer-coarse:data-[orientation=vertical]:after:-inset-y-3",
        // A guide shows while hovered (after a beat), focused or dragged.
        "before:absolute before:bg-foreground/40 before:opacity-0 before:transition-opacity before:duration-quick before:content-[''] motion-reduce:before:transition-none",
        "data-[orientation=horizontal]:before:inset-y-0 data-[orientation=horizontal]:before:-inset-x-px data-[orientation=vertical]:before:inset-x-0 data-[orientation=vertical]:before:-inset-y-px",
        "hover:before:opacity-100 hover:before:delay-150 focus-key:before:opacity-100 data-dragging:before:opacity-100 data-dragging:before:delay-0",
        "focus-visible:after:rounded-sm focus-key:after:focus-border",
        props.class,
      )}
      {...rest}
    >
      <Show when={props.withHandle}>
        <span
          aria-hidden="true"
          class="z-10 rounded-full bg-card shadow-raised group-data-[orientation=horizontal]/handle:h-6 group-data-[orientation=horizontal]/handle:w-1.5 group-data-[orientation=vertical]/handle:h-1.5 group-data-[orientation=vertical]/handle:w-6"
        />
      </Show>
    </KResizable.Handle>
  );
}
