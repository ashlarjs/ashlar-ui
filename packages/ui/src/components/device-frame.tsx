import type { JSX } from "@solidjs/web";
import { Show, createSignal, omit, onSettled } from "solid-js";
import { cn } from "../lib/utils";
import { WindowFrameControls } from "./window-frame";
import { useLabels } from "./locale-provider";

/*
 * A device around a screen: a phone, a tablet or a desktop window, each at its real size in CSS
 * pixels. The whole device scales down to fit the room it has, so what is inside is laid out at the
 * device's width and only drawn smaller. Give `src` and the screen is an iframe, so media queries
 * inside it see the device's width; give children and they render in a size container, so
 * container queries respond but media queries still see the page.
 *
 * Every device is one body: a bezel, a screen, a top bar (status bar or window title bar) and a
 * bottom strip (home indicator). Changing device or orientation animates their sizes and corners
 * instead of swapping markup, and the screen's content stays mounted throughout.
 */

export type DeviceFrameDevice = "phone" | "tablet" | "desktop";
export type DeviceFrameOrientation = "portrait" | "landscape";

/**
 * Screens in CSS pixels, portrait. `top` and `bottom` are the status bar (the desktop's title bar)
 * and home indicator, outside the viewport as on the device; `bezel` and `radius` draw the body.
 * The phone's and tablet's `height` include their bars; the desktop's is its viewport alone.
 */
export const DEVICE_SIZES = {
  phone: { width: 390, height: 844, top: 47, bottom: 34, bezel: 12, radius: 56 },
  tablet: { width: 820, height: 1180, top: 24, bottom: 20, bezel: 16, radius: 38 },
  /** A window: the bezel is Window Frame's padding, the corner follows the theme's `--radius-3xl`. */
  desktop: { width: 1280, height: 800, top: 32, bottom: 0, bezel: 6, radius: 0 },
} as const;

export type DeviceFrameOptions = { device?: DeviceFrameDevice; orientation?: DeviceFrameOrientation };

/** Resolves a device and orientation to the sizes DeviceFrame draws. */
export function deviceLayout(options: DeviceFrameOptions = {}) {
  const device = options.device ?? "phone";
  const desktop = device === "desktop";
  const spec = DEVICE_SIZES[device];
  const landscape = !desktop && options.orientation === "landscape";
  // A phone turned sideways hides its status bar; the indicator stays at the bottom edge.
  const phone = device === "phone";
  const top = phone && landscape ? 0 : spec.top;
  const bottom = phone && landscape ? 21 : spec.bottom;
  const screenW = landscape ? spec.height : spec.width;
  const screenH = desktop ? spec.height + spec.top : landscape ? spec.width : spec.height;
  return {
    device,
    desktop,
    phone,
    landscape,
    top,
    bottom,
    bezel: spec.bezel,
    radius: spec.radius,
    screen: { width: screenW, height: screenH },
    /** What the page inside gets: the screen less its bars. */
    viewport: { width: screenW, height: screenH - top - bottom },
    /** The whole device before scaling. */
    outer: { width: screenW + spec.bezel * 2, height: screenH + spec.bezel * 2 },
  };
}

export type DeviceFrameProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> &
  DeviceFrameOptions & {
    /** A page to show in the screen, in an iframe at the device's viewport size. */
    src?: string;
    /** Names the iframe for screen readers; the desktop window shows it in its title bar. */
    title?: string;
    /** The tallest the device may be drawn, in CSS pixels; it scales down to fit. Default: no limit. */
    maxHeight?: number;
    /** Class for the device body (the bezel or window), not the outer sizing box. */
    frameClass?: string;
  };

/** Size, corner and scale changes share one calm, decelerating transition; reduced motion snaps. */
const morph = "duration-calm ease-ash motion-reduce:transition-none";

export function DeviceFrame(props: DeviceFrameProps) {
  const labels = useLabels("deviceFrame");
  const rest = omit(props, "class", "device", "orientation", "src", "title", "maxHeight", "frameClass", "children");
  const layout = () => deviceLayout(props);

  let box!: HTMLDivElement;
  const [room, setRoom] = createSignal(0, { ownedWrite: true });
  onSettled(() => {
    const ro = new ResizeObserver(() => setRoom(box.clientWidth));
    ro.observe(box);
    setRoom(box.clientWidth);
    return () => ro.disconnect();
  });
  // Worked out from the target layout, not measured, so the scale moves with the size rather than after it.
  const scale = () => {
    const { outer } = layout();
    return Math.min(1, room() / outer.width, (props.maxHeight ?? Infinity) / outer.height);
  };
  const corner = () => (layout().desktop ? "var(--radius-3xl)" : `${layout().radius}px`);
  const screenCorner = () =>
    layout().desktop ? `max(calc(var(--radius-3xl) - ${layout().bezel}px), 0px)` : `${layout().radius - layout().bezel}px`;

  return (
    <div
      ref={box}
      data-slot="device-frame"
      data-device={layout().device}
      data-orientation={layout().desktop ? undefined : layout().landscape ? "landscape" : "portrait"}
      class={cn("relative w-full transition-[height]", morph, !room() && "invisible", props.class)}
      style={{ height: `${layout().outer.height * scale()}px` }}
      {...rest}
    >
      <div
        class={cn("absolute top-0 left-1/2 origin-top transition-transform", morph)}
        style={{ transform: `translateX(-50%) scale(${scale()})` }}
      >
        <div
          data-slot="device-frame-body"
          class={cn(
            "bg-shell shadow-[inset_0_0_0_1px_var(--border-strong),0_24px_48px_-12px_rgb(0_0_0/0.22)] transition-[padding,border-radius] dark:shadow-[inset_0_0_0_1px_var(--border-strong),0_28px_60px_-12px_rgb(0_0_0/0.7)]",
            morph,
            props.frameClass,
          )}
          style={{ padding: `${layout().bezel}px`, "border-radius": corner() }}
        >
          {/* The screen's corner is the body's minus the bezel, so the two stay concentric. */}
          <div
            data-slot="device-frame-screen"
            class={cn(
              "relative flex flex-col overflow-hidden transition-[width,height,border-radius,background-color]",
              morph,
              layout().desktop ? "bg-transparent" : "bg-background",
            )}
            style={{ width: `${layout().screen.width}px`, height: `${layout().screen.height}px`, "border-radius": screenCorner() }}
          >
            <div aria-hidden="true" class={cn("relative shrink-0 overflow-hidden transition-[height]", morph)} style={{ height: `${layout().top}px` }}>
              <Fade show={layout().desktop}>
                <WindowBar title={props.title ?? `${layout().viewport.width} × ${layout().viewport.height}`} />
              </Fade>
              <Fade show={!layout().desktop}>
                <StatusBar island={layout().phone} />
              </Fade>
            </div>
            <div
              class={cn("relative min-h-0 flex-1 overflow-hidden bg-background transition-[border-radius]", morph)}
              // The desktop's page is an inset panel under the title bar, as in Window Frame.
              style={{ "border-radius": layout().desktop ? screenCorner() : "0px" }}
            >
              <Show when={props.src} fallback={<div class="size-full overflow-auto [container-type:size]">{props.children}</div>}>
                {(src) => <iframe src={src()} title={props.title ?? labels().preview} class="block size-full border-0 bg-background" />}
              </Show>
            </div>
            <div aria-hidden="true" class={cn("flex shrink-0 items-center justify-center overflow-hidden transition-[height]", morph)} style={{ height: `${layout().bottom}px` }}>
              <span class={cn("h-[5px] rounded-full bg-foreground/80 transition-[width]", morph, layout().phone ? "w-[134px]" : "w-[180px]")} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Cross-fades one bar into the other in place while the bar's height moves. */
function Fade(props: { show: boolean; children: JSX.Element }) {
  return (
    <div class={cn("absolute inset-0 transition-opacity", morph, props.show ? "opacity-100" : "pointer-events-none opacity-0")}>
      {props.children}
    </div>
  );
}

/** Window Frame's title bar: the dots, and the title as a chip in the middle. */
function WindowBar(props: { title: string }) {
  return (
    <div class="relative flex h-8 items-center px-2.5">
      <WindowFrameControls />
      <span class="absolute start-1/2 max-w-1/2 -translate-x-1/2 truncate rounded-md bg-foreground/5 px-3 py-0.5 text-ui-sm text-muted-foreground rtl:translate-x-1/2">
        {props.title}
      </span>
    </div>
  );
}

/** Time and status icons, in the text colour. Decoration only. */
function StatusBar(props: { island: boolean }) {
  return (
    <div class="relative flex h-full items-center justify-between px-8 text-[15px] font-semibold text-foreground tabular-nums select-none">
      <span>9:41</span>
      <span
        class={cn(
          "absolute top-[11px] left-1/2 h-[37px] w-[125px] -translate-x-1/2 rounded-full bg-black transition-[opacity,scale]",
          morph,
          props.island ? "opacity-100" : "scale-75 opacity-0",
        )}
      />
      <span class="flex items-center gap-1.5">
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
          <rect x="0" y="7" width="3" height="4" rx="0.8" />
          <rect x="4.6" y="5" width="3" height="6" rx="0.8" />
          <rect x="9.2" y="2.6" width="3" height="8.4" rx="0.8" />
          <rect x="13.8" y="0" width="3" height="11" rx="0.8" />
        </svg>
        <svg width="16" height="11" viewBox="0 0 16 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
          <path d="M1.3 3.8C4.9 0.6 11.1 0.6 14.7 3.8" />
          <path d="M4 6.5C6.2 4.6 9.8 4.6 12 6.5" />
          <circle cx="8" cy="9.3" r="1.2" fill="currentColor" stroke="none" />
        </svg>
        <svg width="26" height="12" viewBox="0 0 26 12" fill="none">
          <rect x="0.6" y="0.6" width="21.8" height="10.8" rx="3.2" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.1" />
          <rect x="2.2" y="2.2" width="18.6" height="7.6" rx="1.8" fill="currentColor" />
          <path d="M24 4v4" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.4" stroke-linecap="round" />
        </svg>
      </span>
    </div>
  );
}
