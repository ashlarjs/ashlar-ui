import { Meta, Title } from "@solidjs/meta";
import { defineFileRoute } from "@solidjs/router/fs";
import { ssg } from "ashlarjs";
import { createSignal, onSettled, Show } from "solid-js";
import { Demo } from "../../components/docs/demo";
import { demoLoader } from "../../components/docs/demos";

export const route = defineFileRoute("/preview", { info: ssg() });

/** Parent attributes that carry the theme: dark mode, accent, palette and any inline overrides. */
const THEME_ATTRS = ["class", "style", "data-accent"];

/*
 * One example on a bare page, for the component studio's DeviceFrame: `/preview?example=button/sizes`.
 * It is drawn inside an iframe at a device's width, so the example's breakpoints respond to that
 * width. Inside a same-origin frame it follows the parent page's theme as it changes.
 */
export default function Preview() {
  const [key, setKey] = createSignal<string>("", { ownedWrite: true });
  onSettled(() => {
    setKey(new URLSearchParams(location.search).get("example") ?? "");
    if (window.parent === window) return;
    let parent: HTMLElement;
    try {
      parent = window.parent.document.documentElement;
    } catch {
      return; // Cross-origin parent: keep this page's own theme.
    }
    const own = document.documentElement;
    const sync = () => {
      for (const name of THEME_ATTRS) {
        const value = parent.getAttribute(name);
        if (value === null) own.removeAttribute(name);
        else if (own.getAttribute(name) !== value) own.setAttribute(name, value);
      }
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(parent, { attributes: true, attributeFilter: THEME_ATTRS });
    return () => observer.disconnect();
  });
  return (
    <>
      <Title>Preview</Title>
      <Meta name="robots" content="noindex" />
      <main class="flex min-h-svh items-center justify-center p-4 sm:p-8">
        <Show when={key()}>
          {(k) => <Demo id={k()} load={demoLoader(k())} />}
        </Show>
      </main>
    </>
  );
}
