import type { JSX } from "@solidjs/web";
import { createSignal, For, onSettled, Show } from "solid-js";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { CodeBlock, CodeCopyButton } from "@ashlar-ui/ui/components/code-block";
import { MonitorIcon, CodeIcon, EyeIcon } from "@ashlar-ui/ui/icons";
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

const TabletIcon = (p: JSX.SvgSVGAttributes<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true" {...p}>
    <rect x="5" y="3" width="14" height="18" rx="2.5" />
    <path d="M11 18h2" />
  </svg>
);
const PhoneIcon = (p: JSX.SvgSVGAttributes<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true" {...p}>
    <rect x="7" y="3" width="10" height="18" rx="2.5" />
    <path d="M11 18h2" />
  </svg>
);
const FitIcon = (p: JSX.SvgSVGAttributes<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" {...p}>
    <path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15" />
  </svg>
);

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
  const tab = "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-ui font-medium text-muted-foreground hover:text-foreground aria-pressed:bg-fill-active aria-pressed:text-foreground";
  const field = "h-7 cursor-pointer rounded-md border border-border bg-background px-1.5 text-ui text-foreground";

  onSettled(() => {
    const id = location.hash.match(/^#example-(.+)$/)?.[1];
    if (id && props.entries.some((e) => e.key === `${props.name}/${id}`)) setKey(`${props.name}/${id}`);
  });

  function moveExample(event: KeyboardEvent) {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const group = event.currentTarget as HTMLElement;
    const choices = Array.from(group.querySelectorAll<HTMLButtonElement>("button"));
    const current = choices.indexOf(event.target as HTMLButtonElement);
    const forward = (event.key === "ArrowRight") !== (getComputedStyle(group).direction === "rtl");
    const next = event.key === "Home" ? 0 : event.key === "End" ? choices.length - 1
      : (current + (forward ? 1 : -1) + choices.length) % choices.length;
    choices[next]?.focus({ preventScroll: true });
    choices[next]?.click();
    choices[next]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function select(k: string) {
    setKey(k);
    const id = k.includes("/") ? k.split("/")[1] : "";
    history.replaceState(history.state, "", id ? `#example-${id}` : location.pathname);
  }

  return (
    <section id="preview" aria-label={t.preview} class="flex min-w-0 scroll-mt-20 flex-col overflow-hidden rounded-2xl border border-border">
      <div class="flex h-12 items-center gap-1 border-b border-border px-2.5">
        <button type="button" class={tab} aria-pressed={code() ? "false" : "true"} onClick={() => setCode(false)}>
          <EyeIcon class="size-4" />{t.preview}
        </button>
        <Show when={!props.pro && entry().source}>
          <button type="button" class={tab} aria-pressed={code() ? "true" : "false"} onClick={() => setCode(true)}>
            <CodeIcon class="size-4" />{t.code}
          </button>
        </Show>
        <div class="flex-1" />
        <Show when={!code()}>
          <SegmentedControl
            ariaLabel={t.viewport}
            size="sm"
            class="shrink-0 max-sm:hidden"
            value={viewport()}
            onChange={setViewport}
            options={[
              { value: "fit", ariaLabel: t.fit, label: <FitIcon /> },
              { value: "desktop", ariaLabel: t.desktop, label: <MonitorIcon /> },
              { value: "tablet", ariaLabel: t.tablet, label: <TabletIcon /> },
              { value: "mobile", ariaLabel: t.mobile, label: <PhoneIcon /> },
            ]}
          />
        </Show>
        <Show when={!props.pro && entry().source}>
          <span class="mx-1.5 h-4 w-px bg-border max-sm:hidden" />
          <CodeCopyButton value={source} label={t.copyExample} />
        </Show>
      </div>
      <Show when={code() && !props.pro && entry().source}
        fallback={
          <div class={cn("studio-stage flex justify-center overflow-auto p-3", props.spacious ? "min-h-96" : "min-h-64 sm:min-h-72")}>
            <div
              class="flex w-full items-center justify-center rounded-xl transition-[max-width] duration-200 ease-out motion-reduce:transition-none data-[framed]:bg-background data-[framed]:shadow-[inset_0_0_0_1px_var(--border)]"
              data-framed={viewport() === "fit" ? undefined : ""}
              style={{ "max-width": VIEWPORTS[viewport()] }}
            >
              <div class="min-w-0 max-w-full px-2 py-10 sm:p-8">
                <Demo id={entry().key} pro={props.pro} options={tooltip() ? { side: side(), delay: delay(), preview: true } : undefined} />
              </div>
            </div>
          </div>
        }
      >
        <div class={cn("min-w-0 overflow-auto bg-code", props.spacious ? "h-96" : "h-64 sm:h-72")}>
          <CodeBlock code={source()} language="tsx" lineNumbers copyable={false} class="rounded-none shadow-none" />
        </div>
      </Show>
      <Show when={tooltip()}>
        <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-border px-3 py-2.5 text-ui-sm text-muted-foreground">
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
      <Show when={props.entries.length > 1}>
        <div class="flex items-center gap-3 border-t border-border p-2.5">
          <span class="ps-2 text-ui-sm font-medium text-muted-foreground max-sm:hidden">{t.examples}</span>
          <div role="radiogroup" onKeyDown={moveExample} aria-label={t.example} class="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto scroll-fade-x [scrollbar-width:none]">
            <For each={props.entries}>
              {(e) => (
                <button
                  type="button"
                  role="radio"
                  tabindex={e.key === key() ? 0 : -1}
                  aria-checked={e.key === key() ? "true" : "false"}
                  onClick={() => select(e.key)}
                  class={cn(
                    "flex h-8 shrink-0 cursor-pointer items-center rounded-md px-2.5 text-ui whitespace-nowrap outline-none transition-colors duration-instant focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    e.key === key() ? "bg-fill-active font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {e.title}
                </button>
              )}
            </For>
          </div>
        </div>
      </Show>
      <Show when={entry().description}>
        <p class="border-t border-border px-4 py-3 text-ui text-muted-foreground">{entry().description}</p>
      </Show>
    </section>
  );
}
