import { useLocation } from "@solidjs/router";
import { createSignal, For, onSettled } from "solid-js";
import type { HeaderSlots } from "quartzdocs";
import { componentPages, ComponentsMenu } from "@/components/site/components-menu";
import { DevStatus } from "@/components/site/dev-status";
import { NavigationMenuHighlight } from "@ashlar-ui/ui/components/navigation-menu";
import { LocaleProvider } from "@ashlar-ui/ui/components/locale-provider";
import { LocaleSwitcher } from "@ashlar-ui/ui/components/locale-switcher";
import { Customizer } from "@/components/site/customizer";
import { alternates, unlocalize, useLocalize, useSiteLocale, useT } from "@/lib/i18n";

/*
 * What the AshlarUI site adds to Quartzdocs' header (the `header` option in vite.config.ts): the
 * Components mega menu in the section links, and the account link.
 */

/** Which header link a path belongs to: component pages count as Components, not Docs. */
function section(path: string) {
  if (componentPages().has(path)) return "/docs/components";
  if (path.startsWith("/docs")) return "/docs";
  if (path.startsWith("/icons")) return "/icons";
  if (path.startsWith("/blog")) return "/blog";
  if (path.startsWith("/showcase")) return "/showcase";
  return "";
}

/** The section links, with Components as the mega menu when the build has Pro. */
export const HeaderNav: HeaderSlots["HeaderNav"] = (props) => {
  const location = useLocation();
  const localize = useLocalize();
  const current = () => section(unlocalize(location.pathname).replace(/(.)\/+$/, "$1"));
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
          <a href={localize(link.href)} data-header-link aria-current={current() === link.href ? "page" : undefined} class={`relative ${props.linkClass}`}>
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
  const t = useT();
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

/** The token customizer takes the theme menu's place: accent and mode are in it, with the rest of the tokens. */
export const ThemeMenu: HeaderSlots["ThemeMenu"] = Customizer;

/** The language menu: the same page in each language it exists in, labelled in the page's own. */
export const HeaderActions: HeaderSlots["HeaderActions"] = () => {
  const location = useLocation();
  const locale = useSiteLocale();
  const langs = () => alternates(new URL(location.pathname, "http://x"));
  return (
    <LocaleProvider
      locale={locale() === "ja" ? "ja" : locale() === "zh-hant" ? "zh-CN" : "en"}
      labels={locale() === "zh-hant" ? { language: "語言", languageCurrent: (l: string) => `語言：${l}` } : undefined}
    >
      <LocaleSwitcher value={locale()} locales={langs()} size="icon" />
    </LocaleProvider>
  );
};
