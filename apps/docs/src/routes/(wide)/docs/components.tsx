import { Button } from "@ashlar-ui/ui/components/button";
import { Meta, Title } from "@solidjs/meta";
import { useLocation, useNavigate } from "@solidjs/router";
import { defineFileRoute } from "@solidjs/router/fs";
import { ssg } from "ashlarjs";
import { DocsShell } from "quartzdocs";
import { For } from "solid-js";
import { hasDemo } from "../../../../components/docs/demos";
import { VisibleDemo } from "../../../../components/docs/visible-demo";
import { COMPONENT_COUNT, getGroups } from "../../../../lib/docs";
import { useLocalize, useT } from "../../../../lib/i18n";

// Outside src/routes/docs so the wall gets the full width, not the docs article column.
export const route = defineFileRoute("/docs/components", { info: ssg() });

const lede = `${COMPONENT_COUNT} free components and blocks. Open one for its examples, install command and API.`;
const groups = getGroups().map((g) => ({ ...g, items: g.items.filter((i) => !i.meta?.pro) }));
const items = groups.flatMap((g) => g.items.map((item) => ({ item, category: g.category })));
const chip =
  "rounded-full text-ui-lg font-normal text-muted-foreground hover:text-foreground focus-key:text-foreground focus-key:focus-underline aria-pressed:bg-secondary aria-pressed:font-medium aria-pressed:text-foreground";

/**
 * Every component as a masonry of live previews, each card as tall as its demo. Category chips
 * filter the wall in place; the choice lives in the URL hash, so links like #forms work.
 */
export default function Components() {
  const t = useT();
  const localize = useLocalize();
  const location = useLocation();
  const navigate = useNavigate();
  const active = () => {
    const h = location.hash.replace(/^#/, "");
    return groups.some((g) => g.category.toLowerCase() === h) ? h : "";
  };
  const pick = (cat: string) =>
    navigate(localize(cat ? `/docs/components#${cat}` : "/docs/components"), {
      replace: true,
      scroll: false,
    });

  return (
    <DocsShell>
      <Title>{`${t.components} · AshlarUI`}</Title>
      <Meta name="description" content={lede} />
      <div class="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 pt-3 pb-8 sm:px-8 md:ps-2 lg:pe-10 lg:ps-4 lg:pb-10">
        <header class="flex flex-col gap-3">
          <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">{t.components}</h1>
          <p class="max-w-2xl text-lg text-muted-foreground">{lede}</p>
        </header>
        <div
          role="toolbar"
          aria-label={t.categories}
          class="sticky top-14 z-10 -mx-2 flex items-center gap-0.5 overflow-x-auto bg-background/90 px-2 py-2 backdrop-blur-xl [scrollbar-width:none]"
        >
          <Button
            variant="ghost"
            aria-pressed={active() === "" ? "true" : "false"}
            data-focus="text"
            class={chip}
            onClick={() => pick("")}
          >
            {t.filterAll}
            <span class="text-ui-sm text-muted-foreground tabular-nums">{items.length}</span>
          </Button>
          <For each={groups}>
            {(g) => (
              <Button
                variant="ghost"
                aria-pressed={active() === g.category.toLowerCase() ? "true" : "false"}
                data-focus="text"
                class={chip}
                onClick={() => pick(g.category.toLowerCase())}
              >
                {t.cat[g.category as keyof typeof t.cat] ?? g.category}
                <span class="text-ui-sm text-muted-foreground tabular-nums">{g.items.length}</span>
              </Button>
            )}
          </For>
        </div>
        <ul class="columns-1 gap-4 sm:columns-2 xl:columns-3">
          <For each={items}>
            {({ item, category }) => {
              const scaled = category === "Templates" || category === "Blocks";
              return (
                <li
                  hidden={!!active() && active() !== category.toLowerCase()}
                  class="mb-6 break-inside-avoid"
                >
                  <a
                    data-focus="self"
                    href={localize(`/docs/${item.name}`)}
                    class="group flex flex-col gap-2.5 rounded-2xl outline-none"
                  >
                    <div class="overflow-hidden rounded-2xl bg-shell group-hover:bg-fill-active group-[:focus-visible:not([data-pointer-focus])]:bg-fill-active">
                      {scaled ? (
                        hasDemo(item.name) ? (
                          <div
                            class="pointer-events-none relative h-72 overflow-hidden"
                            inert
                            aria-hidden="true"
                          >
                            <VisibleDemo
                              id={item.name}
                              class="absolute start-0 top-0 h-[400%] w-[400%] origin-top-left scale-25 rtl:origin-top-right"
                            />
                          </div>
                        ) : null
                      ) : (
                        <div inert aria-hidden="true">
                          <VisibleDemo
                            id={item.name}
                            class="pointer-events-none flex min-h-40 items-center justify-center p-8"
                          />
                        </div>
                      )}
                    </div>
                    <div class="flex flex-col gap-0.5 px-1">
                      <span class="text-base font-medium tracking-tight group-[:focus-visible:not([data-pointer-focus])]:focus-underline">
                        {item.title}
                      </span>
                      <span class="flex gap-1.5 text-ui text-muted-foreground">
                        <span>{t.cat[category as keyof typeof t.cat] ?? category}</span>
                        <span aria-hidden="true">·</span>
                        <span class="line-clamp-1">{item.description}</span>
                      </span>
                    </div>
                  </a>
                </li>
              );
            }}
          </For>
        </ul>
      </div>
    </DocsShell>
  );
}
