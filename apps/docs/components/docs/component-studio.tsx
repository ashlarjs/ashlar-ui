import type { JSX } from "@solidjs/web";
import { createSignal, For, onSettled, Show } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { cn } from "@ashlar-ui/ui/lib/utils";
import CopyPage from "../site/copy-page";
import { CheckIcon, CodeIcon, CopyIcon, EyeIcon, LinkIcon, MonitorIcon, XIcon } from "@ashlar-ui/ui/icons";
import { Demo } from "./demo";
import { ui, type Locale } from "@/lib/i18n";

/** One thing the stage can show: the main demo or a named example, with its source. */
export type StudioEntry = { key: string; title: string; description?: string; source: string };

export type StudioProps = {
  name: string;
  title: string;
  summary?: string;
  install: string;
  backHref: string;
  markdownUrl: string;
  pageUrl: string;
  entries: StudioEntry[];
  /** Static Usage view rendered by Astro (install, usage, code, API, notes), passed as a named slot. */
  usage?: JSX.Element;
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
 * Two-panel component page. The stage shows the live preview (with viewport widths) or the Usage
 * view; the rail card holds the title, the example list, Share and Copy install.
 * `#example-<id>` in the URL opens that example.
 * shortcut: viewports constrain a div rather than an iframe, so a component's media queries don't
 * respond; move the stage into an iframe when a component needs breakpoints.
 */
export default function ComponentStudio(props: StudioProps) {
  const t = ui(props.locale ?? "en");
  const [key, setKey] = createSignal(props.entries[0]?.key ?? props.name);
  const [view, setView] = createSignal<"preview" | "usage">("preview");
  const [viewport, setViewport] = createSignal<Viewport>("fit");
  const [copied, setCopied] = createSignal<"" | "share" | "install">("");
  const entry = () => props.entries.find((e) => e.key === key()) ?? props.entries[0]!;

  onSettled(() => {
    const id = location.hash.match(/^#example-(.+)$/)?.[1];
    if (id && props.entries.some((e) => e.key === `${props.name}/${id}`)) setKey(`${props.name}/${id}`);
    if (location.hash === "#usage") setView("usage");
  });

  function select(k: string) {
    setKey(k);
    setView("preview");
    const id = k.includes("/") ? k.split("/")[1] : "";
    history.replaceState(null, "", id ? `#example-${id}` : location.pathname);
  }

  async function copy(text: string, what: "share" | "install") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(""), 1600);
    } catch {
      // clipboard blocked: nothing to show
    }
  }

  return (
    <div class="grid grid-cols-1 gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_19rem]">
      <section aria-label={t.preview} class="flex min-h-[28rem] min-w-0 flex-col overflow-hidden rounded-2xl bg-card shadow-raised">
        <div class="flex h-12 shrink-0 items-center gap-2 px-2">
          <SegmentedControl
            ariaLabel={t.view}
            size="sm"
            value={view()}
            onChange={setView}
            options={[
              { value: "preview", label: <><EyeIcon />{t.preview}</> },
              { value: "usage", label: <><CodeIcon />{t.usage}</> },
            ]}
          />
          <SegmentedControl
            ariaLabel={t.viewport}
            size="sm"
            class={cn("max-sm:hidden", view() !== "preview" && "invisible")}
            value={viewport()}
            onChange={setViewport}
            options={[
              { value: "fit", ariaLabel: t.fit, label: <FitIcon /> },
              { value: "desktop", ariaLabel: t.desktop, label: <MonitorIcon /> },
              { value: "tablet", ariaLabel: t.tablet, label: <TabletIcon /> },
              { value: "mobile", ariaLabel: t.mobile, label: <PhoneIcon /> },
            ]}
          />
          <div class="ms-auto">
            <CopyPage markdownUrl={props.markdownUrl} pageUrl={props.pageUrl} locale={props.locale} />
          </div>
        </div>
        <div hidden={view() !== "preview"} class="relative flex min-h-0 flex-1 flex-col">
          <div class="flex min-h-0 flex-1 justify-center overflow-auto px-3 pb-3">
            <div
              class="flex w-full items-center justify-center rounded-xl transition-[max-width] duration-200 ease-out data-[framed]:bg-background data-[framed]:shadow-[inset_0_0_0_1px_var(--border)]"
              data-framed={viewport() === "fit" ? undefined : ""}
              style={{ "max-width": VIEWPORTS[viewport()] }}
            >
              <div class="min-w-0 max-w-full p-8">
                <Demo id={entry().key} pro={props.pro} />
              </div>
            </div>
          </div>
          <Show when={entry().description}>
            <p class="px-5 pb-4 text-center text-ui-sm text-muted-foreground">{entry().description}</p>
          </Show>
        </div>
        <div hidden={view() !== "usage"} class="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
          {props.usage}
        </div>
      </section>

      <aside class="flex flex-col gap-5 rounded-2xl bg-card p-5 shadow-raised lg:min-h-0">
        <div class="flex flex-col gap-1.5">
          <div class="flex items-start justify-between gap-2">
            <h1 class="text-2xl font-semibold tracking-tight">{props.title}</h1>
            <a
              href={props.backHref}
              aria-label={t.backToComponents}
              title={t.backToComponents}
              class="-me-1.5 grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground outline-none hover:bg-fill-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <XIcon class="size-4" />
            </a>
          </div>
          <Show when={props.summary}>
            <p class="text-ui text-muted-foreground">{props.summary}</p>
          </Show>
        </div>
        <div class="flex min-h-0 flex-col gap-1.5">
          <span class="text-ui-sm font-medium">{t.example}</span>
          <div role="radiogroup" aria-label={t.example} class="flex flex-col gap-0.5 overflow-y-auto">
            <For each={props.entries}>
              {(e) => (
                <button
                  type="button"
                  role="radio"
                  aria-checked={e.key === key() ? "true" : "false"}
                  onClick={() => select(e.key)}
                  class={cn(
                    "flex h-8 shrink-0 cursor-pointer items-center rounded-lg px-2.5 text-start text-ui outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    e.key === key()
                      ? "bg-background font-medium text-foreground shadow-raised dark:bg-fill-active dark:shadow-none"
                      : "text-muted-foreground hover:bg-fill-hover hover:text-foreground",
                  )}
                >
                  {e.title}
                </button>
              )}
            </For>
          </div>
        </div>
        <div class="mt-auto flex flex-col gap-2">
          <Button variant="outline" onClick={() => copy(location.href, "share")}>
            <Show when={copied() === "share"} fallback={<LinkIcon data-icon="inline-start" />}>
              <CheckIcon data-icon="inline-start" />
            </Show>
            {copied() === "share" ? t.linkCopied : t.share}
          </Button>
          <Show when={props.install}>
            <Button onClick={() => copy(props.install, "install")}>
              <Show when={copied() === "install"} fallback={<CopyIcon data-icon="inline-start" />}>
                <CheckIcon data-icon="inline-start" />
              </Show>
              {copied() === "install" ? t.copied : t.copyInstall}
            </Button>
          </Show>
        </div>
      </aside>
    </div>
  );
}
