import { Drawer as D, useDrawer } from "@sinhong2011/solid-drawer";
import type { JSX } from "@solidjs/web";
import { Show, createContext, createMemo, createSignal, omit, useContext } from "solid-js";
import { drawerHandleClass, drawerMotion, drawerScrimClass, type Polymorphic } from "../lib/drawer-motion";
import { cn } from "../lib/utils";
import { useLabels } from "./locale-provider";

type SheetContextValue = {
  modal: () => boolean;
  contained: () => boolean;
  floating: () => boolean;
  snapPoints: () => number[];
  snap: () => number;
  setSnap: (index: number) => void;
};

const SheetContext = createContext<SheetContextValue>();

function useSheet() {
  const ctx = useContext(SheetContext);
  if (!ctx) throw new Error("BottomSheet parts must be used inside <BottomSheet>");
  return ctx;
}

export type BottomSheetProps = {
  children: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Visible heights as fractions of the viewport, smallest first. Default [0.5, 0.92]. */
  snapPoints?: number[];
  /** Index into `snapPoints` the sheet opens at. Default 0. */
  defaultSnap?: number;
  /** Controlled snap index. */
  snap?: number;
  onSnapChange?: (index: number) => void;
  /** Allow drag-down, Esc and backdrop press to close. Default true. */
  dismissible?: boolean;
  /** Index from which the scrim is fully dark; below it the scrim fades with the sheet. Default 0: dark at every height. */
  fadeFromIndex?: number;
  /** Draw the element marked `data-drawer-wrapper` back behind the sheet, as phones do. */
  scaleBackground?: boolean;
  /** Hold focus, show the backdrop and pin the page. False leaves the page live underneath, with no backdrop. Default true. */
  modal?: boolean;
  /** Only the handle starts a drag, so content such as a map or slider keeps its own touches. Default false. */
  handleOnly?: boolean;
  /** Opened from inside another sheet: the parent scales back and follows this sheet's drag. */
  nested?: boolean;
  /**
   * Hold the sheet off the screen edges with every corner rounded, as a card that floats. Without
   * `snapPoints` it also sizes to its content and eases to each new height as the content changes.
   */
  floating?: boolean;
  /** Mount into this element and measure heights against it instead of the window, so the sheet stays inside a panel. */
  container?: HTMLElement;
};

/**
 * A panel that rises from the bottom edge and rests at one or more heights. It follows the finger,
 * rubber-bands past its tallest height, and a flick carries it to the next height or away.
 */
export function BottomSheet(props: BottomSheetProps) {
  // A floating sheet without snap points has none: it rests at its content's height.
  const sorted = createMemo(() => [...(props.snapPoints ?? (props.floating ? [] : [0.5, 0.92]))].sort((a, b) => a - b));
  const [own, setOwn] = createSignal(props.defaultSnap ?? 0, { ownedWrite: true });
  const snap = () => props.snap ?? own();
  const setSnap = (i: number) => {
    if (props.snap === undefined) setOwn(i);
    props.onSnapChange?.(i);
  };
  const motion = drawerMotion();
  const Root = props.nested ? D.NestedRoot : D.Root;
  return (
    <SheetContext value={{ modal: () => props.modal !== false, contained: () => !!props.container, floating: () => !!props.floating, snapPoints: sorted, snap, setSnap }}>
      <Root
        direction="bottom"
        modal={props.modal}
        handleOnly={props.handleOnly}
        container={props.container}
        open={props.open}
        defaultOpen={props.defaultOpen}
        onOpenChange={(o) => {
          if (o && props.snap === undefined) setOwn(props.defaultSnap ?? 0);
          props.onOpenChange?.(o);
        }}
        dismissible={props.dismissible}
        snapPoints={sorted().length ? sorted() : undefined}
        activeSnapPoint={sorted().length ? (sorted()[snap()] ?? sorted()[0]) : undefined}
        onActiveSnapPointChange={(p) => {
          if (p === null) return;
          const i = sorted().indexOf(p as number);
          if (i >= 0 && i !== snap()) setSnap(i);
        }}
        fadeFromIndex={props.fadeFromIndex ?? 0}
        shouldScaleBackground={props.scaleBackground}
        setBackgroundColorOnScale={false}
        transitionDuration={motion.transitionDuration}
        transitionEasing={motion.transitionEasing}
      >
        {props.children}
      </Root>
    </SheetContext>
  );
}

export const BottomSheetTrigger = D.Trigger as Polymorphic;
export const BottomSheetClose = D.Close as Polymorphic;

export type BottomSheetContentProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "ref" | "style"> & {
  ref?: (el: HTMLDivElement) => void;
  /** Show the grip at the top. Default true. */
  showHandle?: boolean;
};

export function BottomSheetContent(props: BottomSheetContentProps) {
  const sheet = useSheet();
  const rest = omit(props, "class", "children", "showHandle");
  const tallest = () => sheet.snapPoints()[sheet.snapPoints().length - 1];
  // No snap points: the content sets the height. In a container, heights are fractions of it, not the viewport.
  const height = () => {
    const t = tallest();
    if (t === undefined) return undefined;
    return sheet.contained() ? `${t * 100}%` : `${t * 100}dvh`;
  };
  const inner = () => (
    <>
      <Show when={props.showHandle !== false}>
        <BottomSheetHandle />
      </Show>
      <div class="flex min-h-0 flex-1 flex-col">{props.children}</div>
    </>
  );
  return (
    <D.Portal>
      <Show when={sheet.modal()}>
        <D.Overlay data-slot="bottom-sheet-backdrop" class={cn(drawerScrimClass, sheet.contained() && "absolute")} />
      </Show>
      <Show
        when={sheet.floating()}
        fallback={
          <D.Content
            data-slot="bottom-sheet-content"
            style={{ height: height() }}
            class={cn(
              sheet.contained() ? "absolute" : "fixed",
              "inset-x-0 bottom-0 z-50 mx-auto flex w-full max-w-xl flex-col rounded-t-[min(calc(var(--radius)*2.8),var(--radius-max))] bg-popover text-popover-foreground shadow-xl outline-none",
              // Runs on below the viewport, so a pull past the tallest height shows sheet, not page.
              "after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-[50vh] after:bg-popover",
              props.class,
            )}
            {...rest}
          >
            {inner()}
          </D.Content>
        }
      >
        {/* The margin is part of the moving box, so the sheet clears the bottom edge as it closes. */}
        <D.Content
          data-slot="bottom-sheet-content"
          data-floating=""
          style={{ height: height() }}
          class={cn(
            sheet.contained() ? "absolute" : "fixed",
            "inset-x-0 bottom-0 z-50 mx-auto flex max-h-full w-full max-w-md flex-col px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] outline-none",
          )}
          {...rest}
        >
          <div
            data-slot="bottom-sheet-panel"
            class={cn("flex min-h-0 flex-1 flex-col overflow-hidden rounded-[min(calc(var(--radius)*2.8),var(--radius-max))] bg-popover text-popover-foreground shadow-xl", props.class)}
          >
            {inner()}
          </div>
        </D.Content>
      </Show>
    </D.Portal>
  );
}

/**
 * Grip at the top of the sheet: drag it to resize or dismiss. A tap, Enter or Space steps up to the
 * next height and from the tallest back down to the first; a sheet with one height closes instead.
 */
export function BottomSheetHandle(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const labels = useLabels("bottomSheet");
  const sheet = useSheet();
  const drawer = useDrawer();
  const rest = omit(props, "class", "aria-label");
  const multiple = () => sheet.snapPoints().length > 1;
  const top = () => sheet.snap() === sheet.snapPoints().length - 1;
  const step = () => {
    if (!multiple()) drawer.close();
    else sheet.setSnap(top() ? 0 : sheet.snap() + 1);
  };
  // A press that neither moved nor lingered is a tap; anything else was a drag.
  let downAt = 0;
  let downX = 0;
  let downY = 0;
  return (
    <div data-slot="bottom-sheet-handle" class={cn("flex h-7 w-full shrink-0 items-center justify-center", props.class)}>
      <D.Handle
        preventCycle
        role="button"
        tabindex={0}
        aria-label={(props["aria-label"] as string | undefined) ?? (multiple() ? (top() ? labels().collapse : labels().expand) : labels().close)}
        class={cn(drawerHandleClass, "outline-none focus-key:focus-border")}
        onPointerDown={(e: PointerEvent) => {
          downAt = performance.now();
          downX = e.clientX;
          downY = e.clientY;
        }}
        onClick={(e: MouseEvent) => {
          if (performance.now() - downAt > 400 || Math.hypot(e.clientX - downX, e.clientY - downY) > 4) return;
          step();
        }}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          step();
        }}
        {...rest}
      />
    </div>
  );
}

export function BottomSheetHeader(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="bottom-sheet-header" class={cn("flex shrink-0 flex-col gap-1 px-6 pt-1 pb-4", props.class)} {...rest} />;
}

/** The scrolling middle. It takes vertical touches back from the sheet, which claims drags. */
export function BottomSheetBody(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return <div data-slot="bottom-sheet-body" class={cn("min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain px-6 pb-6 text-ui", props.class)} {...rest} />;
}

export function BottomSheetFooter(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="bottom-sheet-footer"
      class={cn("flex shrink-0 items-center justify-end gap-2 border-t border-border px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]", props.class)}
      {...rest}
    />
  );
}

export function BottomSheetTitle(props: JSX.HTMLAttributes<HTMLHeadingElement>) {
  const rest = omit(props, "class");
  return <D.Title data-slot="bottom-sheet-title" class={cn("font-heading text-lg leading-snug font-semibold icon-bold", props.class)} {...rest} />;
}

export function BottomSheetDescription(props: JSX.HTMLAttributes<HTMLParagraphElement>) {
  const rest = omit(props, "class");
  return <D.Description data-slot="bottom-sheet-description" class={cn("text-ui leading-relaxed text-muted-foreground", props.class)} {...rest} />;
}
