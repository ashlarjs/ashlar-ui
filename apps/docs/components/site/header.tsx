import { useLocation } from "@solidjs/router";
import { createSignal, For, onSettled } from "solid-js";
import type { HeaderSlots } from "quartzdocs";
import { componentPages, ComponentsMenu } from "@/components/site/components-menu";
import { DevStatus } from "@/components/site/dev-status";
import { NavigationMenuHighlight } from "@ashlar-ui/ui/components/navigation-menu";
import { ui } from "@/lib/i18n";

/*
 * What the AshlarUI site adds to Quartzdocs' header (the `header` option in vite.config.ts): the
 * Components mega menu in the section links, and the account link.
 */

const t = ui("en");

/** Which header link a path belongs to: component pages count as Components, not Docs. */
function section(path: string) {
  if (componentPages().has(path)) return "/docs/components";
  if (path.startsWith("/docs")) return "/docs";
  if (path.startsWith("/icons")) return "/icons";
  if (path.startsWith("/blog")) return "/blog";
  return "";
}

/** The section links, with Components as the mega menu when the build has Pro. */
export const HeaderNav: HeaderSlots["HeaderNav"] = (props) => {
  const location = useLocation();
  const current = () => section(location.pathname.replace(/(.)\/+$/, "$1"));
  return (
    <div class="relative flex items-center gap-0.5">
      {import.meta.env.DEV && <DevStatus />}
      {/* One hover fill glides across every section link, the Components trigger included. */}
      <NavigationMenuHighlight selector="a[data-header-link],[data-slot=navigation-menu-trigger]" />
    <For each={props.links}>
      {(link) =>
        link.href === "/docs/components" && ComponentsMenu ? (
          <ComponentsMenu
            current={current() === link.href}
            class={`${props.linkClass} gap-1 hover:bg-transparent aria-[current=page]:bg-transparent data-expanded:bg-transparent data-expanded:text-foreground`}
          />
        ) : (
          <a href={link.href} data-header-link aria-current={current() === link.href ? "page" : undefined} class={`relative ${props.linkClass}`}>
            {link.title}
          </a>
        )
      }
    </For>
    </div>
  );
};

/*
 * Builds with buyer sign-in (UAT today) set PUBLIC_ACCOUNT=on. /account and /api/auth are served
 * by the private sign-in Worker, so other builds show no link; `pnpm dev` proxies them to the
 * Worker's `cf dev` when PUBLIC_ACCOUNT is on.
 */
const ACCOUNT = import.meta.env.PUBLIC_ACCOUNT === "on";

/** Asked once per visit: the link reads "Account" once there is a session. */
let session: Promise<{ user?: unknown } | null> | undefined;

function AccountLink(props: { linkClass: string }) {
  const [signedIn, setSignedIn] = createSignal(false);
  onSettled(() => {
    session ??= fetch("/api/auth/get-session", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    void session.then((s) => setSignedIn(!!s?.user));
  });
  return (
    <a href="/account" data-account-link class={`${props.linkClass} ms-1 max-md:hidden`}>
      {signedIn() ? t.account : t.signIn}
    </a>
  );
}

export const HeaderEnd: HeaderSlots["HeaderEnd"] = ACCOUNT ? AccountLink : undefined;
