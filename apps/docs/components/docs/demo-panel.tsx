import type { JSX } from "@solidjs/web";
import { createSignal, Show } from "solid-js";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { cn } from "@ashlar-ui/ui/lib/utils";
import { CodeIcon, EyeIcon, MonitorIcon } from "@ashlar-ui/ui/icons";
import { Demo } from "./demo";
import { ui, type Locale } from "@/lib/i18n";

const VIEWPORTS = { fit: "100%", desktop: "1024px", tablet: "768px", mobile: "390px" } as const;
type Viewport = keyof typeof VIEWPORTS;

const icon = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.75", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" } as const;
const FitIcon = () => (
  <svg {...icon}>
    <path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15" />
  </svg>
);
const TabletIcon = () => (
  <svg {...icon}>
    <rect x="5" y="3" width="14" height="18" rx="2.5" />
    <path d="M11 18h2" />
  </svg>
);
const PhoneIcon = () => (
  <svg {...icon}>
    <rect x="7" y="3" width="10" height="18" rx="2.5" />
    <path d="M11 18h2" />
  </svg>
);

export type DemoPanelProps = {
  /** Demo key: "button" or "button/sizes". */
  id: string;
  pro?: boolean;
  /** Show the viewport-width buttons (the page's main demo). */
  viewports?: boolean;
  /** Taller stage, for blocks and templates. */
  tall?: boolean;
  /** Highlighted source, rendered by Astro and passed as a named slot. Omitted for Pro items. */
  code?: JSX.Element;
  locale?: Locale;
  class?: string;
};

/**
 * One surface for a demo: a toolbar with Preview / Code tabs (and viewport widths on the main demo),
 * then a stage sized to the demo on a faint dot grid. The code is rendered on the server and only
 * hidden, so it stays in the page for search and copying.
 * shortcut: viewports constrain a div rather than an iframe, so a component's media queries don't
 * respond; move the stage into an iframe when a component needs breakpoints.
 */
export default function DemoPanel(props: DemoPanelProps) {
  const t = ui(props.locale ?? "en");
  const [view, setView] = createSignal<"preview" | "code">("preview");
  const [viewport, setViewport] = createSignal<Viewport>("fit");
  const hasCode = () => !props.pro && props.code != null;

  return (
    <div data-slot="demo-panel" class={cn("overflow-hidden rounded-xl bg-card shadow-raised", props.class)}>
      <div class="flex h-11 items-center gap-2 border-b border-border px-2">
        <Show when={hasCode()}>
          <SegmentedControl
            ariaLabel={t.view}
            size="sm"
            value={view()}
            onChange={setView}
            options={[
              { value: "preview", label: <><EyeIcon />{t.preview}</> },
              { value: "code", label: <><CodeIcon />{t.code}</> },
            ]}
          />
        </Show>
        <Show when={props.viewports}>
          <SegmentedControl
            ariaLabel={t.viewport}
            size="sm"
            class={cn("ms-auto max-sm:hidden", view() !== "preview" && "invisible")}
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
      </div>
      <div
        hidden={view() !== "preview"}
        class={cn("flex justify-center overflow-auto p-3", props.tall ? "min-h-[32rem]" : props.viewports ? "min-h-72" : "min-h-52")}
        style={{
          "background-image": "radial-gradient(color-mix(in oklab, var(--foreground) 9%, transparent) 1px, transparent 1px)",
          "background-size": "16px 16px",
        }}
      >
        <div
          class="flex w-full items-center justify-center rounded-lg transition-[max-width] duration-(--duration-standard) ease-ash motion-reduce:transition-none data-[framed]:bg-background data-[framed]:shadow-[inset_0_0_0_1px_var(--border)]"
          data-framed={viewport() === "fit" ? undefined : ""}
          style={{ "max-width": VIEWPORTS[viewport()] }}
        >
          <div class={cn("min-w-0 max-w-full", props.viewports ? "p-6 sm:p-10" : "p-6 sm:p-8")}>
            <Demo id={props.id} pro={props.pro} />
          </div>
        </div>
      </div>
      <Show when={hasCode()}>
        <div
          hidden={view() !== "code"}
          class="max-h-[32rem] overflow-auto [&_[data-slot=code-block]]:rounded-none [&_[data-slot=code-block]]:shadow-none"
        >
          {props.code}
        </div>
      </Show>
    </div>
  );
}
