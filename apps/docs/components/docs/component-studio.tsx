import { AutoHeight } from "@ashlar-ui/ui/components/auto-height";
import { NativeSelect } from "@ashlar-ui/ui/components/native-select";
import { useLocation } from "@solidjs/router";
import { animate } from "motion";
import { createEffect, createSignal, For, onSettled, Show } from "solid-js";
import { Tabs, TabsList, TabsTab } from "@ashlar-ui/ui/components/tabs";
import { DURATION, EASE_DRAWER, EASE_OUT, FADE_REDUCED, reducedMotion } from "@ashlar-ui/ui/lib/motion";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { CodeBlock, CodeCopyButton } from "@ashlar-ui/ui/components/code-block";
import { WindowFrame, WindowFrameBar, WindowFrameBody, WindowFrameTitle } from "@ashlar-ui/ui/components/window-frame";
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
  locale?: Locale;
};

/** Where an example sits in the Code view's tree: `progress` → examples/progress-demo.tsx. */
const exampleFile = (key: string) => (key.includes("/") ? `examples/${key}.tsx` : `examples/${key}-demo.tsx`);

const VIEWPORTS = { fit: "100%", desktop: "1024px", tablet: "768px", mobile: "390px" } as const;
type Viewport = keyof typeof VIEWPORTS;

/**
 * The component page's preview: view mode and tools on top, a large stage, and the examples listed
 * underneath by name and description; choosing one swaps the stage and its code in place.
 * `#example-<id>` in the URL opens that example.
 * shortcut: viewports constrain a div rather than an iframe, so a component's media queries don't
 * respond; move the stage into an iframe when a component needs breakpoints.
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
    <section id="preview" aria-label={t.preview} class="@container flex min-w-0 scroll-mt-20 flex-col gap-3">
      <Show when={props.entries.length > 1}>
        <ExampleBar entries={props.entries} active={key()} select={select} label={t.examples} />
      </Show>

      <div class="flex h-7 items-center justify-between gap-2">
        <Show when={hasSource()}>
          <div role="group" aria-label={`${t.preview} / ${t.code}`} class="flex shrink-0 items-center gap-0.5">
            <For
              each={[
                { value: false, ariaLabel: t.preview, icon: <EyeIcon class="size-3.5" /> },
                { value: true, ariaLabel: t.code, icon: <CodeIcon class="size-3.5" /> },
              ]}
            >
              {(opt) => (
                <button
                  type="button"
                  aria-label={opt.ariaLabel}
                  aria-pressed={code() === opt.value ? "true" : "false"}
                  onClick={() => code() !== opt.value && setCode(opt.value)}
                  data-focus="self"
                  class="grid size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground outline-none transition-colors duration-quick hover:bg-fill-hover hover:text-foreground focus-key:focus-border aria-pressed:bg-fill-active aria-pressed:text-foreground"
                >
                  {opt.icon}
                </button>
              )}
            </For>
          </div>
        </Show>

        <div class="ms-auto flex shrink-0 items-center gap-1">
          <Show when={!code() || !hasSource()}>
            <div
              role="group"
              aria-label={t.viewport}
              class="flex shrink-0 items-center gap-0.5 @max-lg:hidden"
            >
              <For
                each={[
                  { value: "fit" as const, ariaLabel: t.fit, icon: <MaximizeIcon class="size-3.5" /> },
                  { value: "desktop" as const, ariaLabel: t.desktop, icon: <MonitorIcon class="size-3.5" /> },
                  { value: "tablet" as const, ariaLabel: t.tablet, icon: <TabletIcon class="size-3.5" /> },
                  { value: "mobile" as const, ariaLabel: t.mobile, icon: <SmartphoneIcon class="size-3.5" /> },
                ]}
              >
                {(opt) => (
                  <button
                    type="button"
                    aria-label={opt.ariaLabel}
                    aria-pressed={viewport() === opt.value ? "true" : "false"}
                    onClick={() => setViewport(opt.value)}
                    data-focus="self"
                    class="grid size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground outline-none transition-colors duration-quick hover:bg-fill-hover hover:text-foreground focus-key:focus-border aria-pressed:bg-fill-active aria-pressed:text-foreground"
                  >
                    {opt.icon}
                  </button>
                )}
              </For>
            </div>
          </Show>
          <Show when={!code() && hasSource()}>
            <span aria-hidden="true" class="mx-1 h-3.5 w-px bg-border @max-lg:hidden" />
            <CodeCopyButton value={source} label={t.copyExample} />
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
                <ViewportFrame viewport={viewport()}>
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
                </ViewportFrame>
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
  );
}

/**
 * Renders the demo inside a realistic device shell when a viewport preset is active:
 * `desktop` uses AshlarUI's own WindowFrame, `tablet` and `mobile` wrap the screen in a clean
 * iPad / iPhone bezel with status bar and home indicator.
 */
function ViewportFrame(props: { viewport: Viewport; children: any }) {
  const statusIcons = () => (
    <span aria-hidden="true" class="flex items-center gap-1.5 text-foreground/85">
      {/* Signal bars */}
      <svg width="15" height="10" viewBox="0 0 15 10" fill="currentColor">
        <rect x="0" y="6.5" width="2.5" height="3.5" rx="0.7" />
        <rect x="3.8" y="4.5" width="2.5" height="5.5" rx="0.7" />
        <rect x="7.6" y="2.2" width="2.5" height="7.8" rx="0.7" />
        <rect x="11.4" y="0" width="2.5" height="10" rx="0.7" />
      </svg>
      {/* Wi-Fi */}
      <svg width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
        <path d="M1.2 3.4C4.4 0.6 9.6 0.6 12.8 3.4" />
        <path d="M3.5 5.8C5.4 4.1 8.6 4.1 10.5 5.8" />
        <circle cx="7" cy="8.4" r="1.1" fill="currentColor" stroke="none" />
      </svg>
      {/* Battery */}
      <svg width="24" height="11" viewBox="0 0 24 11" fill="none">
        <rect x="0.6" y="0.6" width="19.8" height="9.8" rx="2.8" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.1" />
        <rect x="2.2" y="2.2" width="16.6" height="6.6" rx="1.5" fill="#30d158" />
        <path d="M21.8 3.6V7.4" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.4" stroke-linecap="round" />
      </svg>
    </span>
  );

  return (
    <Show
      when={props.viewport !== "fit"}
      fallback={
        <div class="my-auto flex w-full min-w-0 items-center justify-center px-2 py-6 @lg:px-5 @2xl:px-8">
          {props.children}
        </div>
      }
    >
      <Show
        when={props.viewport === "desktop"}
        fallback={
          <div
            data-framed=""
            data-device={props.viewport}
            style={{ "max-width": VIEWPORTS[props.viewport] }}
            class="device-shell my-2 flex flex-col"
          >
            <div class="device-screen flex-1">
              {/* Authentic iOS / iPadOS status bar */}
              <div
                aria-hidden="true"
                class={cn(
                  "relative flex shrink-0 items-center justify-between select-none",
                  props.viewport === "mobile" ? "px-7 pt-3.5 pb-2.5" : "px-6 pt-3 pb-2",
                )}
              >
                <span class="text-ui-xs font-semibold tracking-tight tabular-nums text-foreground">9:41</span>
                <Show when={props.viewport === "mobile"}>
                  <span class="device-island" />
                </Show>
                {statusIcons()}
              </div>
              <div class="flex flex-1 min-w-0 items-center justify-center px-4 py-8">
                {props.children}
              </div>
              {/* Home indicator */}
              <div aria-hidden="true" class="flex shrink-0 justify-center pt-2 pb-2.5">
                <span class={cn("device-home", props.viewport === "mobile" ? "w-28" : "w-36")} />
              </div>
            </div>
          </div>
        }
      >
        <WindowFrame
          data-framed=""
          data-device="desktop"
          size="sm"
          style={{ "max-width": VIEWPORTS.desktop }}
          class="my-2 w-full bg-foreground/[0.07] dark:bg-white/[0.06]"
        >
          <WindowFrameBar>
            <WindowFrameTitle align="center">1024px</WindowFrameTitle>
          </WindowFrameBar>
          <WindowFrameBody class="flex items-center justify-center px-6 py-10">
            {props.children}
          </WindowFrameBody>
        </WindowFrame>
      </Show>
    </Show>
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
        <button
          type="button"
          aria-label="Previous example"
          onClick={() => step(-1)}
          class="grid size-6 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none transition-colors duration-quick hover:bg-fill-hover hover:text-foreground focus-key:focus-border"
          data-focus="self"
        >
          <ChevronLeftIcon class="size-3.5" />
        </button>
        <span class="min-w-7 text-center font-mono text-ui-2xs text-muted-foreground tabular-nums select-none">
          {activeIndex() + 1}/{props.entries.length}
        </span>
        <button
          type="button"
          aria-label="Next example"
          onClick={() => step(1)}
          class="grid size-6 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none transition-colors duration-quick hover:bg-fill-hover hover:text-foreground focus-key:focus-border"
          data-focus="self"
        >
          <ChevronRightIcon class="size-3.5" />
        </button>
      </div>
    </div>
  );
}
