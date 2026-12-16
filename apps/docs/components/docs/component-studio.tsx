import { AutoHeight } from "@ashlar-ui/ui/components/auto-height";
import { NativeSelect } from "@ashlar-ui/ui/components/native-select";
import { useLocation } from "@solidjs/router";
import { animate } from "motion";
import { createEffect, createSignal, For, onSettled, Show } from "solid-js";
import { Tabs, TabsList, TabsTab } from "@ashlar-ui/ui/components/tabs";
import { DURATION, EASE_DRAWER, EASE_OUT, FADE_REDUCED, reducedMotion } from "@ashlar-ui/ui/lib/motion";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { CodeBlock, CodeCopyButton } from "@ashlar-ui/ui/components/code-block";
import { DeviceFrame, deviceLayout } from "@ashlar-ui/ui/components/device-frame";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@ashlar-ui/ui/components/tooltip";
import type { JSX } from "@solidjs/web";
import { ChevronLeftIcon, ChevronRightIcon, CodeIcon, EyeIcon, MonitorIcon, SmartphoneIcon, TabletIcon, MaximizeIcon } from "@ashlar-ui/ui/icons";
import { Demo, type DemoLoader } from "./demo";
import { CodeFiles } from "./code-files";
import { tOf, useSiteLocale, type Locale } from "@/lib/i18n";
import { createQueryState } from "@/lib/query-state";

/** One thing the stage can show: the main demo or a named example, with its source. */
/** `description` is trusted HTML from inlinePlain(): inline code only, no links or other markup. */
export type StudioEntry = {
  key: string;
  title: string;
  description?: string;
  /** The example's code; absent for Pro items, whose source never reaches the build. */
  source?: string;
  load: DemoLoader;
};

export type StudioProps = {
  name: string;
  entries: StudioEntry[];
  spacious?: boolean;
  /** A Pro item: its stage shows a placeholder when the Pro checkout wasn't in the build. */
  pro?: boolean;
  /** Offer the device views. Off for items whose examples are devices themselves. Default true. */
  devices?: boolean;
  locale?: Locale;
};

/** Where an example sits in the Code view's tree: `progress` → examples/progress-demo.tsx. */
const exampleFile = (key: string) => (key.includes("/") ? `examples/${key}.tsx` : `examples/${key}-demo.tsx`);

/** The stage's viewport presets (the `device` query value) and the DeviceFrame each one draws. */
const VIEWPORTS = { fit: undefined, desktop: "desktop", tablet: "tablet", mobile: "phone" } as const;
type Viewport = keyof typeof VIEWPORTS;

/**
 * The component page's preview: view mode and tools on top, a large stage, and the examples listed
 * underneath by name and description; choosing one swaps the stage and its code in place.
 * `#example-<id>` in the URL opens that example.
 * A device preset draws the example in a DeviceFrame: an iframe of /preview at the device's real
 * width, so the example's breakpoints respond to it.
 * shortcut: the Tooltip stage's placement and delay options don't reach the iframe; pass them in the
 * preview URL if a device view of them is ever needed.
 */
export default function ComponentStudio(props: StudioProps) {
  const siteLocale = useSiteLocale();
  const t = tOf(() => props.locale ?? siteLocale());
  const defaultKey = props.entries[0]?.key ?? props.name;
  const [key, setKey] = createQueryState<string>("example", {
    defaultValue: defaultKey,
    parse: (raw) => {
      const target = raw.includes("/") ? raw : `${props.name}/${raw}`;
      return props.entries.some((e) => e.key === target) ? target : null;
    },
    serialize: (k) => (k.includes("/") ? k.split("/")[1]! : k),
  });
  const [viewport, setViewport] = createQueryState<Viewport>("device", {
    defaultValue: "fit",
    parse: (raw) => (raw in VIEWPORTS ? (raw as Viewport) : null),
  });
  const [landscape, setLandscape] = createQueryState<boolean>("rotate", {
    defaultValue: false,
    parse: (raw) => (raw === "1" ? true : null),
    serialize: () => "1",
  });
  /** What DeviceFrame draws for the chosen preset. */
  const deviceOptions = () => {
    const device = VIEWPORTS[viewport()];
    if (!device) return undefined;
    return { device, orientation: landscape() ? ("landscape" as const) : ("portrait" as const) };
  };
  const rotatable = () => viewport() === "tablet" || viewport() === "mobile";
  const entry = () => props.entries.find((e) => e.key === key()) ?? props.entries[0]!;

  const [view, setView] = createQueryState<"preview" | "code">("view", {
    defaultValue: "preview",
    parse: (raw) => (raw === "code" || raw === "preview" ? raw : null),
  });
  const code = () => view() === "code";
  // Set on a user toggle so the panel swap animates; a page that loads in code view stays still.
  let toggled = false;
  const setCode = (next: boolean) => {
    toggled = true;
    setView(next ? "code" : "preview");
  };
  const [side, setSide] = createQueryState<"top" | "bottom" | "left" | "right">("side", {
    defaultValue: "top",
    parse: (raw) => (raw === "top" || raw === "bottom" || raw === "left" || raw === "right" ? raw : null),
  });
  const [delay, setDelay] = createQueryState<number>("delay", {
    defaultValue: 300,
    parse: (raw) => {
      const n = Number(raw);
      return n === 0 || n === 300 || n === 800 ? n : null;
    },
  });
  const tooltip = () => key() === "tooltip";
  const source = () => {
    const code = entry().source ?? "";
    if (!tooltip()) return code;
    return code.replace('side = "top"', `side = "${side()}"`).replace("delay = 300", `delay = ${delay()}`);
  };
  const hasSource = () => !props.pro && !!entry().source;

  // Older links open an example with `#example-<id>`: honour it when `?example=` is absent. Read from
  // the router, which reaches the visitor's real URL after a static page hydrates.
  const location = useLocation();
  createEffect(
    () => location.hash,
    (hash) => {
      const id = hash.match(/^#example-(.+)$/)?.[1];
      if (id && !location.query.example && props.entries.some((e) => e.key === `${props.name}/${id}`)) {
        setKey(`${props.name}/${id}`);
      }
    },
  );

  let direction = 0;
  function select(k: string) {
    if (k === key()) return;
    const prevIdx = props.entries.findIndex((e) => e.key === key());
    const nextIdx = props.entries.findIndex((e) => e.key === k);
    direction = nextIdx >= prevIdx ? 1 : -1;
    setKey(k);
  }

  return (
    <TooltipProvider delay={400}>
    <section id="preview" aria-label={t.preview} class="@container flex min-w-0 scroll-mt-20 flex-col gap-3">
      <Show when={props.entries.length > 1}>
        <ExampleBar entries={props.entries} active={key()} select={select} label={t.examples} />
      </Show>

      <div class="flex h-7 items-center justify-between gap-2">
        <Show when={hasSource()}>
          <SegmentedControl
            size="sm"
            ariaLabel={`${t.preview} / ${t.code}`}
            value={code() ? "code" : "preview"}
            onChange={(v) => setCode(v === "code")}
            options={[
              { value: "preview", label: <EyeIcon />, ariaLabel: t.preview },
              { value: "code", label: <CodeIcon />, ariaLabel: t.code },
            ]}
          />
        </Show>

        <div class="ms-auto flex shrink-0 items-center gap-1">
          <Show when={props.devices !== false && (!code() || !hasSource())}>
            <div class="flex shrink-0 items-center gap-2 @max-lg:hidden">
              {/* The page's viewport in CSS pixels, as the device lays it out. */}
              <span
                aria-live="polite"
                class={cn(
                  "font-mono text-ui-2xs text-muted-foreground tabular-nums transition-opacity duration-quick ease-ash",
                  deviceOptions() ? "opacity-100" : "opacity-0",
                )}
              >
                {(() => {
                  const o = deviceOptions();
                  if (!o) return "";
                  const v = deviceLayout(o).viewport;
                  return `${v.width} × ${v.height}`;
                })()}
              </span>
              <SegmentedControl
                size="sm"
                ariaLabel={t.viewport}
                value={viewport()}
                onChange={setViewport}
                options={[
                  { value: "fit", label: <MaximizeIcon />, ariaLabel: t.fit },
                  { value: "desktop", label: <MonitorIcon />, ariaLabel: t.desktop },
                  { value: "tablet", label: <TabletIcon />, ariaLabel: t.tablet },
                  { value: "mobile", label: <SmartphoneIcon />, ariaLabel: t.mobile },
                ]}
              />
              {/* Modifiers of the chosen device: toggles, not choices, so they sit outside the control and slide in when they apply. */}
              <Reveal show={rotatable()}>
                <ToolButton label={t.rotate} pressed={landscape()} onClick={() => setLandscape(!landscape())}>
                  <RotateIcon />
                </ToolButton>
              </Reveal>
            </div>
          </Show>
          <Show when={!code() && hasSource()}>
            <span aria-hidden="true" class="mx-1 h-3.5 w-px bg-border @max-lg:hidden" />
            <Tooltip side="bottom">
              <TooltipTrigger as="span" class="inline-grid">
                <CodeCopyButton value={source} label={t.copyExample} />
              </TooltipTrigger>
              <TooltipContent>{t.copyExample}</TooltipContent>
            </Tooltip>
          </Show>
        </div>
      </div>

      <AutoHeight class="min-w-0">
        <Show
          when={code() && hasSource()}
          fallback={
            <PanelSwap from={toggled ? -1 : 0} class="min-w-0 overflow-hidden rounded-2xl border border-border">
              <div
                class={cn(
                  "studio-stage flex justify-center overflow-x-auto p-3 sm:p-5",
                  props.spacious ? "min-h-96" : "min-h-64 sm:min-h-72",
                )}
              >
                <Show
                  when={props.devices !== false && deviceOptions()}
                  fallback={
                    <div class="my-auto flex w-full min-w-0 items-center justify-center px-2 py-6 animate-in fade-in-0 duration-standard ease-ash @lg:px-5 @2xl:px-8">
                      <Show when={entry()} keyed>
                        {(current) => (
                          <StageSlide direction={direction}>
                            <Demo
                              id={current.key}
                              load={current.load}
                              options={tooltip() ? { side: side(), delay: delay(), preview: true } : undefined}
                            />
                          </StageSlide>
                        )}
                      </Show>
                    </div>
                  }
                >
                  {(options) => (
                    <DeviceFrame
                      {...options()}
                      src={`/preview?example=${encodeURIComponent(entry().key)}`}
                      title={entry().title}
                      maxHeight={680}
                      class="my-2 animate-in fade-in-0 zoom-in-[0.98] duration-standard ease-ash motion-reduce:zoom-in-100"
                    />
                  )}
                </Show>
              </div>
              <Show when={tooltip()}>
                <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-border bg-card/50 px-3 py-2 text-ui-sm text-muted-foreground">
                  <label class="flex items-center gap-2">{t.tooltipPlacement}
                    <NativeSelect size="sm" class="w-auto text-foreground" value={side()} onChange={(e) => setSide(e.currentTarget.value as ReturnType<typeof side>)}>
                      <option value="top">{t.tooltipTop}</option>
                      <option value="right">{t.tooltipRight}</option>
                      <option value="bottom">{t.tooltipBottom}</option>
                      <option value="left">{t.tooltipLeft}</option>
                    </NativeSelect>
                  </label>
                  <label class="flex items-center gap-2">{t.tooltipDelay}
                    <NativeSelect size="sm" class="w-auto text-foreground" value={String(delay())} onChange={(e) => setDelay(Number(e.currentTarget.value))}>
                      <option value="0">0 ms</option>
                      <option value="300">300 ms</option>
                      <option value="800">800 ms</option>
                    </NativeSelect>
                  </label>
                </div>
              </Show>
            </PanelSwap>
          }
        >
          <PanelSwap from={toggled ? 1 : 0} class="min-w-0 scroll-mt-32">
            <CodeFiles
              name={props.name}
              example={{ path: exampleFile(entry().key), content: source() }}
              labels={{ files: "Files" }}
            />
          </PanelSwap>
        </Show>
      </AutoHeight>

      <Show when={entry().description}>
        <p class="px-1 text-ui-sm text-muted-foreground" innerHTML={entry().description} />
      </Show>
    </section>
    </TooltipProvider>
  );
}

/**
 * Preview ⇄ Code entrance: the incoming panel slides in from the side the switch thumb moved toward
 * (code from the end, preview from the start). `from` 0 means no animation (first render).
 */
function PanelSwap(props: { from: number; class?: string; children: any }) {
  let el: HTMLDivElement | undefined;
  onSettled(() => {
    if (!el || props.from === 0) return;
    const anim = reducedMotion()
      ? animate(el, { opacity: [0, 1] }, FADE_REDUCED)
      : animate(
          el,
          { opacity: [0, 1], x: [props.from * 16, 0], filter: ["blur(4px)", "blur(0px)"] },
          { duration: 0.3, ease: EASE_DRAWER },
        );
    return () => anim.stop();
  });
  return (
    <div ref={el} class={props.class}>
      {props.children}
    </div>
  );
}

/** Directional entrance transition when switching examples; skipped on initial mount (direction === 0). */
function StageSlide(props: { direction: number; children: any }) {
  let el: HTMLDivElement | undefined;
  onSettled(() => {
    if (!el || props.direction === 0) return;
    const anim = reducedMotion()
      ? animate(el, { opacity: [0, 1] }, FADE_REDUCED)
      : animate(
          el,
          {
            opacity: [0, 1],
            x: [props.direction * 10, 0],
            scale: [0.985, 1],
            filter: ["blur(2px)", "blur(0px)"],
          },
          { duration: DURATION.quick, ease: EASE_OUT },
        );
    return () => anim.stop();
  });
  return (
    <div ref={el} class="flex w-full min-w-0 items-center justify-center will-change-[transform,opacity,filter]">
      {props.children}
    </div>
  );
}

/**
 * Primary example navigation sitting cleanly above the studio on a single hairline: uses AshlarUI's
 * own underline Tabs (spring-gliding indicator + horizontal scroll fade) paired with a quiet stepper.
 */
function ExampleBar(props: { entries: StudioEntry[]; active: string; select: (key: string) => void; label: string }) {
  let rootRef: HTMLDivElement | undefined;
  const activeIndex = () => Math.max(0, props.entries.findIndex((e) => e.key === props.active));

  function step(delta: number) {
    const len = props.entries.length;
    const next = props.entries[(activeIndex() + delta + len) % len];
    if (next) props.select(next.key);
  }

  createEffect(
    () => props.active,
    () => {
      const btn = rootRef?.querySelector<HTMLElement>('[aria-selected="true"]');
      btn?.scrollIntoView({ inline: "nearest", block: "nearest" });
    },
  );

  return (
    <div
      ref={rootRef}
      data-example-list
      class="flex items-center justify-between gap-3"
    >
      <Tabs value={props.active} onChange={props.select} class="min-w-0 flex-1">
        <TabsList
          variant="underline"
          size="sm"
          aria-label={props.label}
          class="w-full shadow-none"
        >
          <For each={props.entries}>
            {(item) => (
              <TabsTab
                value={item.key}
                id={item.key.includes("/") ? `example-${item.key.split("/").pop()}` : undefined}
              >
                {item.title}
              </TabsTab>
            )}
          </For>
        </TabsList>
      </Tabs>

      <div class="flex shrink-0 items-center gap-0.5">
        <ToolButton label="Previous example" small onClick={() => step(-1)}>
          <ChevronLeftIcon class="size-3.5" />
        </ToolButton>
        <span class="min-w-7 text-center font-mono text-ui-2xs text-muted-foreground tabular-nums select-none">
          {activeIndex() + 1}/{props.entries.length}
        </span>
        <ToolButton label="Next example" small onClick={() => step(1)}>
          <ChevronRightIcon class="size-3.5" />
        </ToolButton>
      </div>
    </div>
  );
}

/** An icon button in the studio's toolbars, named by a tooltip as well as its label. */
function ToolButton(props: { label: string; pressed?: boolean; small?: boolean; onClick: () => void; children: JSX.Element }) {
  return (
    <Tooltip side="bottom">
      <TooltipTrigger
        type="button"
        aria-label={props.label}
        aria-pressed={props.pressed === undefined ? undefined : props.pressed ? "true" : "false"}
        onClick={props.onClick}
        data-focus="self"
        class={cn(
          "grid cursor-pointer place-items-center text-muted-foreground outline-none transition-colors duration-quick hover:bg-fill-hover hover:text-foreground focus-key:focus-border aria-pressed:bg-fill-active aria-pressed:text-foreground",
          props.small ? "size-6 rounded-md" : "size-7 rounded-lg",
        )}
      >
        {props.children}
      </TooltipTrigger>
      <TooltipContent>{props.label}</TooltipContent>
    </Tooltip>
  );
}

/** Slides a toolbar item in and out sideways, so the items after it glide rather than jump. */
function Reveal(props: { show: boolean; children: JSX.Element }) {
  return (
    <div
      inert={!props.show}
      class={cn(
        "-ms-2 grid transition-[grid-template-columns,opacity,margin] duration-standard ease-ash motion-reduce:transition-none",
        props.show ? "ms-0 grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0",
      )}
    >
      <div class="min-w-0 overflow-hidden">{props.children}</div>
    </div>
  );
}

/* Toolbar glyphs the icon set lacks, drawn to its rules: 24 grid, 1.75 stroke, round caps. */
const glyph = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 1.75, "stroke-linecap": "round", "stroke-linejoin": "round" } as const;

/** A phone with an arrow turning it. */
function RotateIcon() {
  return (
    <svg {...glyph} aria-hidden="true">
      <rect x="10" y="9" width="10" height="12" rx="2" />
      <path d="M4 14V9a5 5 0 0 1 5-5h4" />
      <path d="m11 1.75 2.25 2.25L11 6.25" />
    </svg>
  );
}
