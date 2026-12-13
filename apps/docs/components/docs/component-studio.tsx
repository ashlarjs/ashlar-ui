import { NativeSelect } from "@ashlar-ui/ui/components/native-select";
import { Button } from "@ashlar-ui/ui/components/button";
import { createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { Tabs, TabsList, TabsTab, TabsPanel } from "@ashlar-ui/ui/components/tabs";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { CodeBlock, CodeCopyButton } from "@ashlar-ui/ui/components/code-block";
import { WindowFrame, WindowFrameBar, WindowFrameBody, WindowFrameTitle } from "@ashlar-ui/ui/components/window-frame";
import { ChevronDownIcon, MonitorIcon, CodeIcon, EyeIcon, SmartphoneIcon, TabletIcon, MaximizeIcon } from "@ashlar-ui/ui/icons";
import { Demo } from "./demo";
import { ui, type Locale } from "@/lib/i18n";
import { createQueryState } from "@/lib/query-state";

/** One thing the stage can show: the main demo or a named example, with its source. */
/** `description` is trusted HTML from inlinePlain(): inline code only, no links or other markup. */
export type StudioEntry = { key: string; title: string; description?: string; source: string };

export type StudioProps = {
  name: string;
  entries: StudioEntry[];
  spacious?: boolean;
  /** A Pro item: its stage shows a placeholder when the Pro checkout wasn't in the build. */
  pro?: boolean;
  locale?: Locale;
};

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
  const t = ui(props.locale ?? "en");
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
  const setCode = (next: boolean) => setView(next ? "code" : "preview");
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
    if (!tooltip()) return entry().source;
    return entry().source.replace('side = "top"', `side = "${side()}"`).replace("delay = 300", `delay = ${delay()}`);
  };
  const hasSource = () => !props.pro && !!entry().source;
  const [expanded, setExpanded] = createSignal(false);
  const lines = createMemo(() => source().trimEnd().split("\n"));
  const long = () => lines().length > 24;
  const visibleSource = () => long() && !expanded() ? lines().slice(0, 18).join("\n") : source();

  onSettled(() => {
    // Backwards-compatible support for legacy `#example-<id>` hashes when `?example=` is absent.
    const id = location.hash.match(/^#example-(.+)$/)?.[1];
    if (id && !new URLSearchParams(location.search).has("example") && props.entries.some((e) => e.key === `${props.name}/${id}`)) {
      setKey(`${props.name}/${id}`);
    }

    // Astro handles same-page hashes with pushState, so no hashchange fires.
    const follow = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('[data-slot="sidebar-preview"] a[href]');
      if (!link || link.pathname !== location.pathname) return;
      const slug = link.hash.match(/^#example-(.+)$/)?.[1];
      const target = slug ? `${props.name}/${slug}` : props.name;
      if (!props.entries.some(e => e.key === target)) return;
      event.preventDefault();
      setCode(false);
      select(target);
    };
    document.addEventListener("click", follow, true);
    return () => document.removeEventListener("click", follow, true);
  });

  let stage: HTMLDivElement | undefined;
  function select(k: string) {
    setExpanded(false);
    setKey(k);
    // The list sits under the stage: bring the swapped demo back into view on short screens.
    stage?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  return (
    <section id="preview" aria-label={t.preview} class="@container flex min-w-0 scroll-mt-20 flex-col gap-5">
      <div ref={stage} class="min-w-0 scroll-mt-20">
        <Tabs
          class="@container min-w-0 gap-3"
          value={code() && hasSource() ? "code" : "preview"}
          onChange={(value) => setCode(value === "code")}
        >
          <div class="flex items-center justify-between gap-2">
            <TabsList size="sm" aria-label={t.preview}>
              <TabsTab value="preview"><EyeIcon />{t.preview}</TabsTab>
              <Show when={hasSource()}>
                <TabsTab value="code"><CodeIcon />{t.code}</TabsTab>
              </Show>
            </TabsList>
            <div class="ms-auto flex shrink-0 items-center gap-1.5">
              <Show when={!code() || !hasSource()}>
                <SegmentedControl
                  ariaLabel={t.viewport}
                  size="sm"
                  class="shrink-0 @max-lg:hidden [&_button]:px-2"
                  value={viewport()}
                  onChange={setViewport}
                  options={[
                    { value: "fit", ariaLabel: t.fit, label: <MaximizeIcon /> },
                    { value: "desktop", ariaLabel: t.desktop, label: <MonitorIcon /> },
                    { value: "tablet", ariaLabel: t.tablet, label: <TabletIcon /> },
                    { value: "mobile", ariaLabel: t.mobile, label: <SmartphoneIcon /> },
                  ]}
                />
              </Show>
              <Show when={hasSource()}>
                <CodeCopyButton value={source} label={t.copyExample} />
              </Show>
            </div>
          </div>
          <TabsPanel value="preview" class="min-w-0 rounded-2xl">
            <div class={cn("studio-stage flex justify-center overflow-auto rounded-2xl p-3 sm:p-5", props.spacious ? "min-h-96" : "min-h-64 sm:min-h-72")}>
              <ViewportFrame viewport={viewport()}>
                <Demo id={entry().key} pro={props.pro} options={tooltip() ? { side: side(), delay: delay(), preview: true } : undefined} />
              </ViewportFrame>
            </div>
          </TabsPanel>
          <Show when={hasSource()}>
            <TabsPanel value="code" class="min-w-0 scroll-mt-32 rounded-2xl bg-shell">
              <CodeBlock
                code={visibleSource()}
                language="tsx"
                showHeader={false}
                lineNumbers
                copyable={false}
                class="rounded-2xl bg-transparent shadow-none! [&_pre]:w-full! [&_.line]:w-full [&_.line]:whitespace-pre-wrap [&_.line]:wrap-anywhere [&_.line]:ps-[calc(2rem+var(--code-gutter))] [&_.line]:before:-ms-[calc(1rem+var(--code-gutter))]"
              />
              <Show when={long()}>
                <Button variant="ghost"
                  aria-expanded={expanded() ? "true" : "false"}
                  class="h-10 w-full rounded-xl text-muted-foreground hover:text-foreground"
                  onClick={(event) => {
                    if (expanded()) event.currentTarget.closest('[role="tabpanel"]')?.scrollIntoView({ block: "start" });
                    setExpanded(!expanded());
                  }}
                >
                  {expanded() ? t.collapseCode : t.expandCode}
                  <ChevronDownIcon class={cn("size-3.5", expanded() && "rotate-180")} />
                </Button>
              </Show>
            </TabsPanel>
          </Show>
        </Tabs>
      </div>
      <Show when={tooltip()}>
        <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 -mt-3 px-3 py-1 text-ui-sm text-muted-foreground">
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
      <Show when={props.entries.length > 1}>
        <ExampleList entries={props.entries} active={key()} select={select} label={t.examples} />
      </Show>
      <Show when={props.entries.length === 1 && entry().description}>
        <p class="px-1 pt-1 text-ui text-muted-foreground" innerHTML={entry().description} />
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
        <div class="flex w-full min-w-0 items-center justify-center px-2 py-10 @lg:px-5 @2xl:px-8">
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
 * Every example by name and description, under the stage. The active one is filled; keyboard focus
 * underlines the name, the same cue the docs use for links.
 */
function ExampleList(props: { entries: StudioEntry[]; active: string; select: (key: string) => void; label: string }) {
  return (
    <div data-example-list class="flex flex-col gap-2.5">
      <div class="flex items-center gap-2 px-1">
        <h3 class="text-ui-sm font-medium text-muted-foreground">{props.label}</h3>
        <span class="rounded-full bg-secondary px-2 py-0.5 font-mono text-ui-2xs tabular-nums text-muted-foreground">
          {props.entries.length}
        </span>
      </div>
      <ul class="grid gap-2 @2xl:grid-cols-2">
        <For each={props.entries}>
          {(item) => (
            <li class="flex">
              <Button
                variant="ghost"
                data-focus="self"
                aria-pressed={props.active === item.key ? "true" : "false"}
                onClick={() => props.select(item.key)}
                class="group h-auto w-full min-w-0 flex-col items-start gap-1 rounded-2xl bg-shell/65 px-4 py-3 text-start font-normal whitespace-normal transition-colors duration-quick hover:bg-shell focus-key:bg-focus-highlight aria-pressed:bg-secondary dark:bg-shell/75 dark:hover:bg-card/70 dark:aria-pressed:bg-card pointer-coarse:py-3.5"
              >
                <span class="flex items-center gap-2 text-ui font-medium text-muted-foreground group-hover:text-foreground group-[:focus-visible:not([data-pointer-focus])]:text-foreground group-[:focus-visible:not([data-pointer-focus])]:focus-underline group-aria-pressed:text-foreground">
                  <span
                    aria-hidden="true"
                    class="size-1.5 shrink-0 rounded-full bg-foreground/20 transition-colors group-aria-pressed:bg-foreground"
                  />
                  {item.title}
                </span>
                <Show when={item.description}>
                  <span class="line-clamp-2 ps-3.5 text-ui-sm text-muted-foreground" innerHTML={item.description} />
                </Show>
              </Button>
            </li>
          )}
        </For>
      </ul>
    </div>
  );
}
