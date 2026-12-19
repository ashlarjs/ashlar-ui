import { AutoHeight } from "@ashlar-ui/ui/components/auto-height";
import { NativeSelect } from "@ashlar-ui/ui/components/native-select";
import { useLocation } from "@solidjs/router";
import { animate } from "motion";
import { createEffect, createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import { Tabs, TabsList, TabsTab } from "@ashlar-ui/ui/components/tabs";
import { DURATION, EASE_DRAWER, EASE_OUT, FADE_REDUCED, reducedMotion } from "@ashlar-ui/ui/lib/motion";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { CodeBlock, CodeCopyButton } from "@ashlar-ui/ui/components/code-block";
import { DeviceFrame, deviceLayout } from "@ashlar-ui/ui/components/device-frame";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@ashlar-ui/ui/components/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@ashlar-ui/ui/components/tooltip";
import type { JSX } from "@solidjs/web";
import { ChevronLeftIcon, ChevronRightIcon, CodeIcon, EyeIcon, GridIcon, MonitorIcon, SmartphoneIcon, TabletIcon, MaximizeIcon } from "@ashlar-ui/ui/icons";
import { Demo, type DemoLoader } from "./demo";
import { CodeFiles } from "./code-files";
import { tOf, useSiteLocale, useT, type Locale } from "@/lib/i18n";
import { createQueryState, useSetQuery } from "@/lib/query-state";

/** One thing the stage can show: the main demo or a named example, with its source. */
/** `description` is trusted HTML from inlinePlain(): inline code only, no links or other markup. */
export type StudioEntry = {
  key: string;
  title: string;
  description?: string;
  /** The example's code; absent for Pro items, whose source never reaches the build. */
  source?: string;
  /** Whether the preview is only trigger buttons, decided from the source at generate time. */
  trigger?: boolean;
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

  // Trigger-only examples share the stage. Most are known from the source (generate time), so the
  // server-rendered tabs are already grouped; the rest (Pro) are measured once the page is idle.
  for (const e of untrack(() => props.entries)) if (e.trigger !== undefined) triggerOnly.set(e.key, e.trigger);
  const candidates = () => props.entries.filter(mayBeTrigger);
  const [triggersKnown, setTriggersKnown] = createSignal(
    props.entries.length < 2 || props.entries.every((e) => triggerOnly.has(e.key)),
    { ownedWrite: true },
  );
  const [idle, setIdle] = createSignal(false, { ownedWrite: true });
  onSettled(() => {
    if (triggersKnown()) return;
    for (const e of props.entries) if (!mayBeTrigger(e)) triggerOnly.set(e.key, false);
    const id = window.requestIdleCallback
      ? window.requestIdleCallback(() => setIdle(true), { timeout: 1200 })
      : window.setTimeout(() => setIdle(true), 300);
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id));
  });
  const triggerGroup = () => {
    if (!triggersKnown()) return [];
    const list = props.entries.filter((e) => triggerOnly.get(e.key));
    return list.length >= 2 ? list : [];
  };
  const grouped = () => triggerGroup().some((e) => e.key === key());
  const demoOptions = (k: string) => (k === "tooltip" ? { side: side(), delay: delay(), preview: true } : undefined);

  /** Opens one example's code: its key and the code view in one URL write. */
  const setQuery = useSetQuery();
  const showCode = (k: string) => {
    toggled = true;
    setQuery({ example: k === defaultKey ? null : k.includes("/") ? k.split("/")[1]! : k, view: "code" });
  };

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
    <section id="preview" aria-label={t("preview")} class="@container flex min-w-0 scroll-mt-20 flex-col gap-3">
      <Show when={!triggersKnown() && idle()}>
        <TriggerMeasure entries={candidates()} onDone={() => setTriggersKnown(true)} />
      </Show>
      <Show when={props.entries.length > 1}>
        <ExampleBar
          entries={props.entries}
          group={triggerGroup()}
          active={key()}
          select={select}
          label={t("examples")}
          allLabel={t("allExamples")}
          groupLabel={t("variants")}
          code={showCode}
          codeLabel={t("code")}
        />
      </Show>

      <div class="flex h-7 items-center justify-between gap-2">
        <Show when={hasSource()}>
          <SegmentedControl
            size="sm"
            ariaLabel={`${t("preview")} / ${t("code")}`}
            value={code() ? "code" : "preview"}
            onChange={(v) => setCode(v === "code")}
            options={[
              { value: "preview", label: <EyeIcon />, ariaLabel: t("preview") },
              { value: "code", label: <CodeIcon />, ariaLabel: t("code") },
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
                ariaLabel={t("viewport")}
                value={viewport()}
                onChange={setViewport}
                options={[
                  { value: "fit", label: <MaximizeIcon />, ariaLabel: t("fit") },
                  { value: "desktop", label: <MonitorIcon />, ariaLabel: t("desktop") },
                  { value: "tablet", label: <TabletIcon />, ariaLabel: t("tablet") },
                  { value: "mobile", label: <SmartphoneIcon />, ariaLabel: t("mobile") },
                ]}
              />
              {/* Modifiers of the chosen device: toggles, not choices, so they sit outside the control and slide in when they apply. */}
              <Reveal show={rotatable()}>
                <ToolButton label={t("rotate")} pressed={landscape()} onClick={() => setLandscape(!landscape())}>
                  <RotateIcon />
                </ToolButton>
              </Reveal>
            </div>
          </Show>
          <Show when={!code() && hasSource()}>
            <span aria-hidden="true" class="mx-1 h-3.5 w-px bg-border @max-lg:hidden" />
            <Tooltip side="bottom">
              <TooltipTrigger as="span" class="inline-grid">
                <CodeCopyButton value={source} label={t("copyExample")} />
              </TooltipTrigger>
              <TooltipContent>{t("copyExample")}</TooltipContent>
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
                      <Show
                        when={grouped()}
                        fallback={
                          <Show when={entry()} keyed>
                            {(current) => (
                              <StageSlide direction={direction}>
                                <Demo id={current.key} load={current.load} options={demoOptions(current.key)} />
                              </StageSlide>
                            )}
                          </Show>
                        }
                      >
                        <TriggerPanel
                          entries={triggerGroup()}
                          options={demoOptions}
                          codeLabel={t("code")}
                          code={showCode}
                        />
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
                <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-border bg-well px-3 py-2 text-ui-sm text-muted-foreground">
                  <label class="flex items-center gap-2">{t("tooltipPlacement")}
                    <NativeSelect size="sm" class="w-auto text-foreground" value={side()} onChange={(e) => setSide(e.currentTarget.value as ReturnType<typeof side>)}>
                      <option value="top">{t("tooltipTop")}</option>
                      <option value="right">{t("tooltipRight")}</option>
                      <option value="bottom">{t("tooltipBottom")}</option>
                      <option value="left">{t("tooltipLeft")}</option>
                    </NativeSelect>
                  </label>
                  <label class="flex items-center gap-2">{t("tooltipDelay")}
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

      <Show when={(!grouped() || code()) && entry().description}>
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
/** The tab that stands for every trigger-only example while they share the stage. */
const GROUP_TAB = "__variants";

function ExampleBar(props: {
  entries: StudioEntry[];
  /** Trigger-only examples shown together on the stage; they share one tab. */
  group: StudioEntry[];
  active: string;
  select: (key: string) => void;
  label: string;
  allLabel: string;
  groupLabel: string;
  code: (key: string) => void;
  codeLabel: string;
}) {
  const t = useT();
  let rootRef: HTMLDivElement | undefined;
  const [gallery, setGallery] = createSignal(false);
  const inGroup = (key: string) => props.group.some((e) => e.key === key);
  /** The tabs: each example, except the group, which takes the place of its first member. */
  const tabs = createMemo(() => {
    const first = props.group[0]?.key;
    return props.entries
      .filter((e) => !inGroup(e.key) || e.key === first)
      .map((e) => (e.key === first ? { value: GROUP_TAB, title: props.groupLabel, key: e.key } : { value: e.key, title: e.title, key: e.key }));
  });
  const activeTab = () => (inGroup(props.active) ? GROUP_TAB : props.active);
  const activeIndex = () => Math.max(0, tabs().findIndex((t) => t.value === activeTab()));
  /** Opening the group tab shows its first example (or keeps the one already chosen in it). */
  const open = (value: string) => {
    if (value !== GROUP_TAB) return props.select(value);
    if (!untrack(() => inGroup(props.active))) props.select(props.group[0]!.key);
  };

  function step(delta: number) {
    const len = tabs().length;
    const next = tabs()[(activeIndex() + delta + len) % len];
    if (next) open(next.value);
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
      <Tabs value={activeTab()} onChange={open} class="min-w-0 flex-1">
        <TabsList
          variant="underline"
          size="sm"
          aria-label={props.label}
          class="w-full shadow-none"
        >
          <For each={tabs()}>
            {(item) => (
              <TabsTab
                value={item.value}
                id={item.value !== GROUP_TAB && item.key.includes("/") ? `example-${item.key.split("/").pop()}` : undefined}
              >
                {item.title}
                <Show when={item.value === GROUP_TAB}>
                  {/* Same chip as the sidebar's group counts; the tab's 6px gap, pulled in to 4px. */}
                  <span class="-ms-0.5 inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-control-sm px-1 font-[Inter_Variable,Inter,sans-serif] text-[10px] leading-none font-[480] tracking-normal text-muted-foreground tabular-nums shadow-[inset_0_0_0_1px_var(--border)]">
                    {props.group.length}
                  </span>
                </Show>
              </TabsTab>
            )}
          </For>
        </TabsList>
      </Tabs>

      <div class="flex shrink-0 items-center gap-0.5">
        <ToolButton label={t("previousExample")} small onClick={() => step(-1)}>
          <ChevronLeftIcon class="size-3.5" />
        </ToolButton>
        <span class="min-w-7 text-center font-mono text-ui-2xs text-muted-foreground tabular-nums select-none">
          {activeIndex() + 1}/{tabs().length}
        </span>
        <ToolButton label={t("nextExample")} small onClick={() => step(1)}>
          <ChevronRightIcon class="size-3.5" />
        </ToolButton>
        <span aria-hidden="true" class="mx-1 h-3.5 w-px bg-border" />
        <ToolButton label={props.allLabel} small onClick={() => setGallery(true)}>
          <GridIcon class="size-3.5" />
        </ToolButton>
      </div>

      <Dialog open={gallery()} onOpenChange={setGallery}>
        <DialogContent class="max-w-6xl gap-4 p-4 sm:p-6">
          <div class="flex items-baseline gap-2 pe-8">
            <DialogTitle class="text-ui-lg font-semibold">{props.allLabel}</DialogTitle>
            <DialogDescription class="font-mono text-ui-2xs text-muted-foreground tabular-nums">
              {props.entries.length}
            </DialogDescription>
          </div>
          <ExampleGallery
            entries={props.entries}
            select={(k) => {
              props.select(k);
              setGallery(false);
            }}
            codeLabel={props.codeLabel}
            code={(k) => {
              props.code(k);
              setGallery(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Row unit of the gallery's grid: each card spans as many as its measured height needs. */
const GALLERY_ROW = 4;

/** Examples whose preview is nothing but a trigger button, measured once per page visit. */
const triggerOnly = new Map<string, boolean>();

/** A preview is trigger-only when all it shows is buttons, at most one wrapper deep, in one short row. */
function isTriggerOnly(demo: HTMLElement): boolean {
  const shown = (el: Element) => el.getClientRects().length > 0;
  const kids = [...demo.children].filter(shown);
  const leaves = kids.flatMap((k) => (k.matches("button, [role=button]") ? [k] : [...k.children].filter(shown)));
  if (!leaves.length || !leaves.every((l) => l.matches("button, [role=button]"))) return false;
  const top = Math.min(...kids.map((k) => k.getBoundingClientRect().top));
  const bottom = Math.max(...kids.map((k) => k.getBoundingClientRect().bottom));
  return bottom - top <= 56;
}

/** Examples worth measuring: only sources with a trigger or a button can be trigger-only. Pro has no source. */
const mayBeTrigger = (e: StudioEntry) => !e.source || /Trigger|<Button/.test(e.source);

/**
 * Sorts the previews inside `container` (each `[data-gallery-key]` holding a Demo) into trigger-only
 * or not, once every one has drawn something (demos load lazily) or after 1.5s. Returns a cleanup.
 */
function measureTriggers(container: HTMLElement, done: () => void): () => void {
  const until = performance.now() + 1500;
  let frame = 0;
  const check = () => {
    const demos = [...container.querySelectorAll<HTMLElement>("[data-gallery-key] [data-demo]")];
    const ready = demos.every((d) => [...d.children].some((c) => c.getClientRects().length > 0));
    if (!ready && performance.now() < until) {
      frame = requestAnimationFrame(check);
      return;
    }
    for (const d of demos) {
      const key = d.closest<HTMLElement>("[data-gallery-key]")!.dataset.galleryKey!;
      triggerOnly.set(key, isTriggerOnly(d));
    }
    done();
  };
  frame = requestAnimationFrame(check);
  return () => cancelAnimationFrame(frame);
}

/** Renders the candidates once, invisibly and off to the side, to learn which are trigger-only. */
function TriggerMeasure(props: { entries: StudioEntry[]; onDone: () => void }) {
  let box!: HTMLDivElement;
  onSettled(() => measureTriggers(box, props.onDone));
  return (
    <div ref={box} aria-hidden="true" inert class="pointer-events-none invisible fixed top-0 left-0 -z-50 w-[48rem]">
      <For each={props.entries}>
        {(e) => (
          <div data-gallery-key={e.key}>
            <Demo id={e.key} load={e.load} />
          </div>
        )}
      </For>
    </div>
  );
}

/** Columns for n triggers: 3–5, whichever leaves the fewest empty slots in the last row (wider on ties). */
function columns(n: number): number {
  let best = 3;
  for (const c of [3, 4, 5]) if ((Math.ceil(n / c) * c - n) <= (Math.ceil(n / best) * best - n)) best = c;
  return Math.min(best, n);
}

/**
 * The stage when the chosen example is only a trigger: every trigger-only example, live and side by
 * side, each named under its trigger. Nothing is "selected" here; the code button beside a name opens
 * that example's source.
 */
function TriggerPanel(props: {
  entries: StudioEntry[];
  options: (key: string) => object | undefined;
  /** Shows one example's code. */
  code: (key: string) => void;
  codeLabel: string;
}) {
  // As many columns as fit with every example on one line, up to the balanced count. A row of
  // buttons squeezed into a narrow column wraps into its own ragged shape, and several of those
  // side by side read as chaos; wide examples stack one per row instead.
  const [cols, setCols] = createSignal(columns(untrack(() => props.entries.length)), { ownedWrite: true });
  let grid!: HTMLDivElement;
  onSettled(() => {
    const fit = () => {
      const demos = [...grid.querySelectorAll<HTMLElement>("[data-trigger-demo]")];
      // Natural width: lift the cap for one synchronous read (no paint in between).
      for (const d of demos) d.style.maxWidth = "none";
      const widest = Math.max(0, ...demos.map((d) => d.offsetWidth));
      for (const d of demos) d.style.maxWidth = "";
      const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
      const most = columns(props.entries.length);
      let n = most;
      while (n > 1 && n * widest + (n - 1) * gap > grid.clientWidth) n--;
      setCols(n);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(grid);
    for (const d of grid.querySelectorAll("[data-trigger-demo]")) ro.observe(d);
    return () => ro.disconnect();
  });
  return (
    <div
      ref={grid}
      class="grid w-full gap-x-group gap-y-section"
      style={{ "grid-template-columns": `repeat(${cols()}, minmax(0, 1fr))` }}
    >
      <For each={props.entries}>
        {(item) => (
          <div class="flex min-w-0 flex-col items-center gap-related">
            {/* Grows with the demo: a row of triggers can wrap at narrow widths, and a fixed height
                let it spill over the name below. Names in a row line up at the bottom. */}
            {/* Full width, so the demo's max-w-full caps it at the column: on a phone a long row
                wraps inside the panel instead of overflowing it. */}
            <div class="flex min-h-10 w-full flex-1 items-center justify-center">
              <div data-trigger-demo class="w-max max-w-full">
                <Demo id={item.key} load={item.load} options={props.options(item.key)} />
              </div>
            </div>
            <div class="flex max-w-full items-center gap-0.5 text-ui-sm text-muted-foreground">
              <span class="truncate">{item.title}</span>
              <Show when={item.source}>
                <Tooltip side="bottom">
                  <TooltipTrigger
                    type="button"
                    aria-label={`${props.codeLabel} · ${item.title}`}
                    onClick={() => props.code(item.key)}
                    data-focus="self"
                    class="grid size-5 shrink-0 cursor-pointer place-items-center rounded-md text-fg-tertiary outline-none transition-colors duration-quick hover:bg-fill-hover hover:text-foreground focus-key:focus-border"
                  >
                    <CodeIcon class="size-3" />
                  </TooltipTrigger>
                  <TooltipContent>{props.codeLabel}</TooltipContent>
                </Tooltip>
              </Show>
            </div>
          </div>
        )}
      </For>
    </div>
  );
}


/**
 * Every example live. Examples that are only a trigger button share one panel at the top, side by
 * side; the rest are a masonry of cards: a grid with tiny rows where each card spans its own height,
 * so cards pack by height while the DOM (and Tab order) keeps the examples' order.
 * Which examples are triggers is measured from the first render (hidden until then) and remembered.
 * Previews are inert: each card or panel item is one button that opens that example on the stage.
 */
function ExampleGallery(props: {
  entries: StudioEntry[];
  select: (key: string) => void;
  code: (key: string) => void;
  codeLabel: string;
}) {
  const known = () => props.entries.every((e) => triggerOnly.has(e.key));
  const [measured, setMeasured] = createSignal(known(), { ownedWrite: true });
  const triggers = () => {
    if (!measured()) return [];
    const list = props.entries.filter((e) => triggerOnly.get(e.key));
    return list.length >= 2 ? list : [];
  };
  const cards = () => props.entries.filter((e) => !triggers().includes(e));

  /**
   * The card's rows: its height plus the 12px space under it (the wrapper's padding), in row units.
   * Layout height, not the on-screen box: measured mid zoom-in the dialog's scale shrinks the box,
   * and nothing resizes when the zoom ends to correct it.
   */
  const fit = (wrapper: HTMLElement) => {
    const card = wrapper.firstElementChild as HTMLElement | null;
    if (card) wrapper.style.gridRowEnd = `span ${Math.ceil((card.offsetHeight + 12) / GALLERY_ROW)}`;
  };
  let grid!: HTMLDivElement;
  onSettled(() => {
    const ro = new ResizeObserver((records) => {
      for (const r of records) fit((r.target as HTMLElement).parentElement!);
    });
    const observe = () => {
      ro.disconnect();
      for (const w of grid.children) if (w.firstElementChild) ro.observe(w.firstElementChild);
    };
    const mo = new MutationObserver(observe);
    mo.observe(grid, { childList: true });
    observe();

    const stop = measured() ? () => {} : measureTriggers(grid, () => setMeasured(true));
    return () => {
      stop();
      mo.disconnect();
      ro.disconnect();
    };
  });

  return (
    <div
      ref={grid}
      class={cn(
        "grid grid-cols-1 gap-x-3 transition-opacity duration-quick sm:grid-cols-2 lg:grid-cols-3",
        measured() ? "opacity-100" : "opacity-0",
      )}
      style={{ "grid-auto-rows": `${GALLERY_ROW}px` }}
    >
      <Show when={triggers().length}>
        <div class="col-span-full min-w-0 pb-3">
          <div class="@container rounded-2xl bg-well px-group py-section shadow-well">
            <TriggerPanel entries={triggers()} options={() => undefined} code={props.code} codeLabel={props.codeLabel} />
          </div>
        </div>
      </Show>
      <For each={cards()}>
        {(item) => (
          <div class="min-w-0 pb-3" data-gallery-key={item.key}>
            <div class="studio-stage group relative overflow-hidden rounded-2xl shadow-well transition-shadow duration-quick [--stage:var(--well)] hover:shadow-[inset_0_0_0_1px_var(--border-strong)]">
              {/* The caption's room is kept clear at the bottom, so the demo never sits under it. */}
              <div inert class="pointer-events-none relative isolate flex max-h-80 min-h-40 items-center justify-center overflow-hidden px-5 pt-5 pb-14">
                <Demo id={item.key} load={item.load} />
              </div>
              {/* The name always; the description rises under it on hover or keyboard focus. */}
              <div class="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-linear-to-t from-well from-55% to-transparent px-group pt-8 pb-3">
                <span class="block truncate text-ui-sm font-medium">{item.title}</span>
                <Show when={item.description}>
                  <div class="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-standard ease-ash group-hover:grid-rows-[1fr] group-hover:opacity-100 group-has-focus-visible:grid-rows-[1fr] group-has-focus-visible:opacity-100 motion-reduce:transition-none">
                    <p class="min-h-0 overflow-hidden pt-1 text-ui-sm leading-snug text-muted-foreground line-clamp-3" innerHTML={item.description} />
                  </div>
                </Show>
              </div>
              <button
                type="button"
                aria-label={item.title}
                onClick={() => props.select(item.key)}
                class="absolute inset-0 cursor-pointer rounded-[inherit] outline-none focus-key:focus-border"
              />
            </div>
          </div>
        )}
      </For>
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
