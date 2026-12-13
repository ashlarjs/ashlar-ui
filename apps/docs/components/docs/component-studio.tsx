import { createMemo, createSignal, onSettled, Show } from "solid-js";
import { Tabs, TabsList, TabsTab, TabsPanel } from "@ashlar-ui/ui/components/tabs";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { CodeBlock, CodeCopyButton } from "@ashlar-ui/ui/components/code-block";
import { ChevronDownIcon, MonitorIcon, CodeIcon, EyeIcon, SmartphoneIcon, TabletIcon, MaximizeIcon } from "@ashlar-ui/ui/icons";
import { Demo } from "./demo";
import { ui, type Locale } from "@/lib/i18n";

/** One thing the stage can show: the main demo or a named example, with its source. */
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
 * The component page's preview: example tabs and viewport widths over a large stage.
 * `#example-<id>` in the URL opens that example.
 * shortcut: viewports constrain a div rather than an iframe, so a component's media queries don't
 * respond; move the stage into an iframe when a component needs breakpoints.
 */
export default function ComponentStudio(props: StudioProps) {
  const t = ui(props.locale ?? "en");
  const [key, setKey] = createSignal(props.entries[0]?.key ?? props.name);
  const [viewport, setViewport] = createSignal<Viewport>("fit");
  const entry = () => props.entries.find((e) => e.key === key()) ?? props.entries[0]!;

  const [code, setCode] = createSignal(false);
  const [side, setSide] = createSignal<"top" | "bottom" | "left" | "right">("top");
  const [delay, setDelay] = createSignal(300);
  const tooltip = () => key() === "tooltip";
  const source = () => {
    if (!tooltip()) return entry().source;
    return entry().source.replace('side = "top"', `side = "${side()}"`).replace("delay = 300", `delay = ${delay()}`);
  };
  const hasSource = () => !props.pro && !!entry().source;
  const examples = createMemo(() => props.entries.map(({ key, title }) => ({ value: key, label: title })));
  const [expanded, setExpanded] = createSignal(false);
  const lines = createMemo(() => source().trimEnd().split("\n"));
  const long = () => lines().length > 24;
  const visibleSource = () => long() && !expanded() ? lines().slice(0, 18).join("\n") : source();
  const field = "h-7 cursor-pointer rounded-md border border-border bg-background px-1.5 text-ui text-foreground";

  onSettled(() => {
    const id = location.hash.match(/^#example-(.+)$/)?.[1];
    if (id && props.entries.some((e) => e.key === `${props.name}/${id}`)) setKey(`${props.name}/${id}`);
  });

  function select(k: string) {
    setExpanded(false);
    setKey(k);
    const id = k.includes("/") ? k.split("/")[1] : "";
    history.replaceState(history.state, "", id ? `#example-${id}` : location.pathname + location.search);
  }

  return (
    <section id="preview" aria-label={t.preview} class="flex min-w-0 scroll-mt-20 flex-col gap-2">
      <Tabs
        class="@container min-w-0 gap-3"
        value={code() && hasSource() ? "code" : "preview"}
        onChange={(value) => setCode(value === "code")}
      >
        <div class="flex flex-wrap items-center gap-x-3 gap-y-2 @2xl:flex-nowrap">
          <TabsList variant="underline" aria-label={t.preview} class="gap-4 shadow-none">
            <TabsTab value="preview" class="px-1"><EyeIcon />{t.preview}</TabsTab>
            <Show when={hasSource()}>
              <TabsTab value="code" class="px-1"><CodeIcon />{t.code}</TabsTab>
            </Show>
          </TabsList>
          <Show when={props.entries.length > 1}>
            <div class="order-last min-w-0 basis-full @2xl:order-none @2xl:ms-2 @2xl:basis-auto">
              <SegmentedControl
                ariaLabel={t.example}
                size="sm"
                class="flex bg-shell scroll-fade-x"
                value={key()}
                onChange={select}
                options={examples()}
              />
            </div>
          </Show>
          <div class="ms-auto flex shrink-0 items-center gap-1">
            <Show when={!code() || !hasSource()}>
              <SegmentedControl
                ariaLabel={t.viewport}
                size="sm"
                class="shrink-0 bg-transparent @max-lg:hidden [&_button]:px-2"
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
          <div class={cn("studio-stage flex justify-center overflow-auto rounded-2xl p-3", props.spacious ? "min-h-96" : "min-h-64 sm:min-h-72")}>
            <div
              class="flex w-full items-center justify-center rounded-xl data-[framed]:bg-background"
              data-framed={viewport() === "fit" ? undefined : ""}
              style={{ "max-width": VIEWPORTS[viewport()] }}
            >
              <div class="min-w-0 max-w-full px-2 py-10 sm:p-8">
                <Demo id={entry().key} pro={props.pro} options={tooltip() ? { side: side(), delay: delay(), preview: true } : undefined} />
              </div>
            </div>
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
              class="rounded-2xl bg-transparent shadow-none! @max-lg:[&_pre]:w-full @max-lg:[&_.line]:w-full @max-lg:[&_.line]:whitespace-pre-wrap @max-lg:[&_.line]:wrap-anywhere @max-lg:[&_.line]:ps-[calc(2rem+var(--code-gutter))] @max-lg:[&_.line]:before:-ms-[calc(1rem+var(--code-gutter))]"
            />
            <Show when={long()}>
              <button
                type="button"
                aria-expanded={expanded() ? "true" : "false"}
                class="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-ui font-medium text-muted-foreground hover:text-foreground"
                onClick={(event) => {
                  if (expanded()) event.currentTarget.closest('[role="tabpanel"]')?.scrollIntoView({ block: "start" });
                  setExpanded(!expanded());
                }}
              >
                {expanded() ? t.collapseCode : t.expandCode}
                <ChevronDownIcon class={cn("size-3.5", expanded() && "rotate-180")} />
              </button>
            </Show>
          </TabsPanel>
        </Show>
      </Tabs>
      <Show when={tooltip()}>
        <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-3 py-2.5 text-ui-sm text-muted-foreground">
          <label class="flex items-center gap-2">{t.tooltipPlacement}
            <select class={field} value={side()} onChange={(e) => setSide(e.currentTarget.value as ReturnType<typeof side>)}>
              <option value="top">{t.tooltipTop}</option>
              <option value="right">{t.tooltipRight}</option>
              <option value="bottom">{t.tooltipBottom}</option>
              <option value="left">{t.tooltipLeft}</option>
            </select>
          </label>
          <label class="flex items-center gap-2">{t.tooltipDelay}
            <select class={field} value={String(delay())} onChange={(e) => setDelay(Number(e.currentTarget.value))}>
              <option value="0">0 ms</option>
              <option value="300">300 ms</option>
              <option value="800">800 ms</option>
            </select>
          </label>
        </div>
      </Show>
      <Show when={entry().description}>
        <p class="px-1 pt-1 text-ui text-muted-foreground">{entry().description}</p>
      </Show>
    </section>
  );
}
