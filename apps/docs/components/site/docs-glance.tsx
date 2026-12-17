import { useNavigate } from "@solidjs/router";
import type { ParentProps } from "solid-js";
import { GlanceProvider } from "@ashlar-ui/ui/components/glance";

/*
 * Wraps the docs layout in GlanceProvider: Option/Alt + Click on any internal /docs/* link opens
 * a Zen Browser-style quick-peek window with the outer shell chrome stripped (?glance=1), and
 * Expand navigates cleanly via the router. Also hosts `<CodeBlock glance />` code inspection.
 */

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
