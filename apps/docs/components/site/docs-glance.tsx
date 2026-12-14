import { useNavigate } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import type { Component, ParentProps } from "solid-js";

/*
 * Wraps the docs layout in AshlarUI Pro's GlanceProvider (D-012): Option/Alt + Click on any
 * internal /docs/* link opens a Zen Browser-style quick-peek window with the outer shell chrome
 * stripped (?glance=1), and Expand navigates cleanly via the router. When the Pro checkout is
 * absent, ProGlance renders its children directly.
 */

type GlanceTarget = {
  href?: string;
  embedHref?: string;
  title?: string;
};

type GlanceProviderProps = {
  children: JSX.Element;
  match?: (anchor: HTMLAnchorElement, url: URL) => boolean;
  resolve?: (target: GlanceTarget) => GlanceTarget | undefined;
  onExpand?: (target: GlanceTarget) => void;
};

const modules = import.meta.glob<{ GlanceProvider: Component<GlanceProviderProps> }>(
  "@ashlarui-pro/src/components/glance.tsx",
  { eager: true },
);
const GlanceProvider = Object.values(modules)[0]?.GlanceProvider;

function withGlanceParam(href: string): string {
  try {
    const u = new URL(href, window.location.origin);
    u.searchParams.set("glance", "1");
    return `${u.pathname}${u.search}${u.hash}`;
  } catch {
    return `${href}${href.includes("?") ? "&" : "?"}glance=1`;
  }
}

export function ProGlance(props: ParentProps) {
  if (!GlanceProvider) return <>{props.children}</>;
  const navigate = useNavigate();

  return (
    <GlanceProvider
      match={(anchor, url) => {
        if (anchor.hasAttribute("download") || anchor.dataset.glanceIgnore !== undefined) return false;
        if (typeof window === "undefined") return false;
        // Don't nest Glance inside an already-embedded Glance preview.
        if (document.documentElement.hasAttribute("data-glance-embed")) return false;
        if (url.origin !== window.location.origin) return false;
        if (!url.pathname.startsWith("/docs")) return false;
        // Same-page hash links should scroll rather than open Glance.
        if (url.pathname === window.location.pathname && url.hash) return false;
        return true;
      }}
      resolve={(target) => {
        if (!target.href) return target;
        return {
          ...target,
          embedHref: withGlanceParam(target.href),
        };
      }}
      onExpand={(target) => {
        if (target.href) navigate(target.href);
      }}
    >
      {props.children}
    </GlanceProvider>
  );
}
