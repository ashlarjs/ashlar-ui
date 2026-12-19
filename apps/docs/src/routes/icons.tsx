import { Button } from "@ashlar-ui/ui/components/button";
import { Input } from "@ashlar-ui/ui/components/input";
import * as outline from "@ashlar-ui/ui/icons";
import { PrismIcon, prismNames } from "@ashlar-ui/ui/icons/prism";
import { Title } from "@solidjs/meta";
import { defineFileRoute } from "@solidjs/router/fs";
import { Dynamic } from "@solidjs/web";
import { ssg } from "ashlarjs";
import { PmCommand, SiteHeader } from "quartzdocs";
import { createMemo, createSignal, For, Show, type Component } from "solid-js";
import { useT } from "../../lib/i18n";
import { SITE } from "../../lib/site";

export const route = defineFileRoute("/icons", { info: ssg() });

type Glyph = Component<{ size?: number }>;
const outlineNames = Object.keys(outline)
  .filter((key) => key.endsWith("Icon"))
  .sort();
const sets = [
  { id: "prism", label: "Prism", names: [...prismNames] as string[], file: "prism-icon" },
  // The outline set's name is translated (setLabel).
  { id: "outline", label: "", names: outlineNames, file: "icons" },
];
const tones = [
  "chart-6",
  "chart-5",
  "info",
  "chart-1",
  "chart-7",
  "success",
  "info",
  "chart-5",
  "destructive",
  "chart-2",
  "chart-4",
  "chart-1",
];
const action =
  "h-9 rounded-lg text-muted-foreground hover:text-foreground aria-pressed:bg-fill-active aria-pressed:text-foreground focus-key:text-foreground focus-key:focus-underline";
const titleOf = (name: string) => name.replace(/Icon$/, "").replace(/([a-z])([A-Z])/g, "$1 $2");

/** Resolve the glyph's theme colour to portable sRGB, for editors that do not read OKLCH. */
function hexOf(svg: SVGSVGElement) {
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.fillStyle = getComputedStyle(svg).color;
  ctx.fillRect(0, 0, 1, 1);
  return (
    "#" +
    Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("")
  );
}

export default function Icons() {
  const t = useT();
  const labels = t("iconLibrary");
  const setLabel = (set: (typeof sets)[number]) => set.label || labels.outline;
  const [selected, setSelected] = createSignal("prism");
  const [query, setQuery] = createSignal("");
  const [accented, setAccented] = createSignal(false);
  const [status, setStatus] = createSignal("");
  let timer: ReturnType<typeof setTimeout> | undefined;
  let search: HTMLInputElement | undefined;

  const q = () => query().toLowerCase().replace(/\s+/g, "");
  const matches = (name: string) => name.toLowerCase().includes(q());
  const found = createMemo(() => sets.find((s) => s.id === selected())!.names.some(matches));

  async function copy(event: MouseEvent, set: string, name: string, kind: "svg" | "solid") {
    const svg = (event.currentTarget as Element).closest("[data-glyph]")!.querySelector("svg")!;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    const color = hexOf(svg);
    for (const el of [clone, ...clone.querySelectorAll("*")]) el.removeAttribute("_hk");
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("color", color);
    clone.removeAttribute("style");
    const snippet =
      set === "prism"
        ? `import { PrismIcon } from "@/components/ui/prism-icon"\n\n<PrismIcon name="${name}" color="${color}" size={64} />`
        : `import { ${name} } from "@/components/ui/icons"\n\n<${name} size={32} color="${color}" />`;
    try {
      await navigator.clipboard.writeText(kind === "svg" ? clone.outerHTML : snippet);
      setStatus(t("copied"));
    } catch {
      setStatus(labels.failed);
    }
    clearTimeout(timer);
    timer = setTimeout(() => setStatus(""), 1800);
  }

  return (
    <div class="min-h-svh bg-background">
      <Title>{`${t("icons")} · AshlarUI`}</Title>
      <SiteHeader />
      <main
        class="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:py-16"
        data-accented={accented() ? "" : undefined}
      >
        <div class="flex flex-wrap items-center justify-between gap-5">
          <h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">Ashlar {t("icons")}</h1>
          <label class="flex h-10 w-full items-center gap-2 rounded-xl bg-shell px-3 text-sm text-muted-foreground focus-key-within:bg-focus-highlight focus-key-within:text-foreground sm:w-72">
            <outline.SearchIcon size={17} />
            <Input
              ref={(el: HTMLInputElement) => (search = el)}
              type="search"
              aria-label={labels.search}
              placeholder={labels.search}
              value={query()}
              onInput={(e) => setQuery(e.currentTarget.value)}
              class="h-full w-full min-w-0 border-0 bg-transparent px-0 text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-0 dark:bg-transparent"
            />
          </label>
        </div>
        <div class="mt-8 mb-5 flex flex-wrap items-center justify-between gap-3">
          <div class="flex gap-1">
            <For each={sets}>
              {(set) => (
                <Button
                  variant="ghost"
                  aria-pressed={selected() === set.id ? "true" : "false"}
                  data-focus="text"
                  class={action}
                  onClick={() => setSelected(set.id)}
                >
                  {setLabel(set)}{" "}
                  <span class="text-xs text-muted-foreground tabular-nums">{set.names.length}</span>
                </Button>
              )}
            </For>
          </div>
          <Button
            variant="ghost"
            aria-pressed={accented() ? "true" : "false"}
            data-focus="text"
            class={action}
            onClick={() => setAccented(!accented())}
          >
            <outline.AppearanceIcon size={17} />
            <span>{accented() ? labels.original : labels.accent}</span>
          </Button>
        </div>
        <For each={sets}>
          {(set) => (
            <section aria-label={setLabel(set)} hidden={selected() !== set.id || !found()}>
              <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                <For each={set.names}>
                  {(name, index) => {
                    const prism = set.id === "prism";
                    const title = titleOf(name);
                    return (
                      <li
                        data-glyph={name}
                        hidden={!matches(name)}
                        class="group flex min-w-0 flex-col items-center justify-center rounded-2xl bg-shell p-3"
                      >
                        <div
                          data-art
                          style={
                            accented()
                              ? { color: "var(--primary)" }
                              : prism
                                ? { color: `var(--${tones[index() % tones.length]})` }
                                : undefined
                          }
                          class="grid h-24 place-items-center motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-ash motion-safe:group-hover:-translate-y-1"
                        >
                          {prism ? (
                            <PrismIcon
                              idPrefix={`prism-${name}`}
                              name={name as (typeof prismNames)[number]}
                              size={64}
                            />
                          ) : (
                            <Dynamic
                              component={outline[name as keyof typeof outline] as Glyph}
                              size={32}
                            />
                          )}
                        </div>
                        <span class="text-center text-sm font-medium capitalize">{title}</span>
                        <div class="mt-2 flex gap-1 max-sm:[&_button]:px-2">
                          <Button
                            variant="ghost"
                            class={action}
                            aria-label={`${labels.svg} · ${title}`}
                            title={labels.svg}
                            onClick={(e: MouseEvent) => void copy(e, set.id, name, "svg")}
                          >
                            SVG
                          </Button>
                          <Button
                            variant="ghost"
                            class={action}
                            aria-label={`${labels.solid} · ${title}`}
                            title={labels.solid}
                            onClick={(e: MouseEvent) => void copy(e, set.id, name, "solid")}
                          >
                            <outline.CodeIcon size={16} />
                            Solid
                          </Button>
                        </div>
                      </li>
                    );
                  }}
                </For>
              </ul>
              <div class="my-10 max-w-2xl">
                <h2 class="mb-4 text-xl font-semibold tracking-tight">{t("install")}</h2>
                <PmCommand command={`pnpm dlx shadcn@latest add ${SITE}/r/${set.file}.json`} />
              </div>
            </section>
          )}
        </For>
        <Show when={!found()}>
          <div class="py-16 text-center">
            <p role="status" class="mb-3 text-muted-foreground">
              {t("searchEmpty")}
            </p>
            <Button
              variant="ghost"
              data-focus="text"
              class={action}
              onClick={() => {
                setQuery("");
                search?.focus();
              }}
            >
              {labels.clear}
            </Button>
          </div>
        </Show>
        <output
          aria-live="polite"
          class="pointer-events-none fixed inset-x-0 bottom-8 z-40 mx-auto w-fit rounded-full bg-foreground px-4 py-2 text-ui text-background empty:hidden"
        >
          {status()}
        </output>
      </main>
    </div>
  );
}
