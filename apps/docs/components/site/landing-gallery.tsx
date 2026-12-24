import { createSignal, For } from "solid-js";
import { ArrowRightIcon, ArrowUpRightIcon } from "@ashlar-ui/ui/icons";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { Demo } from "@/components/docs/demo";
import { demoLoader } from "@/components/docs/demos";
import { localize, tOf, type Locale } from "@/lib/i18n";

type Example = { demo: string; title: string; name: string };
type Collection = { value: string; label: string; examples: Example[] };

/**
 * Collections of live demos. Each card has the same shape as the landing figures: one surface,
 * a stage, a hairline, then a footer that links to the component's page.
 */
export default function LandingGallery(props: {
  locale: Locale;
  groups: Collection[];
  all: { href: string; label: string };
}) {
  const t = tOf(() => props.locale);
  const [current, setCurrent] = createSignal(props.groups[0].value);
  const active = () => props.groups.find((group) => group.value === current())!;
  return (
    <div class="mt-8">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          ariaLabel={t("liveTitle")}
          value={current()}
          onChange={setCurrent}
          options={props.groups.map(({ value, label }) => ({ value, label }))}
          class="max-w-full max-sm:[&_button]:px-2"
        />
        <a
          href={props.all.href}
          class="group inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-ui-sm font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-key:focus-underline"
        >
          {props.all.label}
          <ArrowRightIcon class="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </a>
      </div>
      <div class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <For each={active().examples}>
          {(item) => (
            <article class="group/example flex min-w-0 flex-col overflow-hidden rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--border)] sm:max-lg:last:col-span-2">
              <div class="flex h-72 items-center justify-center p-6 [&_[data-demo]]:w-full [&_[data-demo]]:max-w-sm sm:max-lg:[&_[data-demo]>*]:max-w-sm">
                <Demo id={item.demo} load={demoLoader(item.demo)} />
              </div>
              <a
                href={localize("/docs/" + item.name + "/", props.locale)}
                class="flex items-center justify-between gap-3 border-t border-border/70 px-5 py-3.5 text-ui font-medium outline-none transition-colors hover:bg-secondary/50 focus-key:bg-focus-highlight"
              >
                <span lang="en">{item.title}</span>
                <ArrowUpRightIcon class="size-4 text-muted-foreground transition-[transform,color] group-hover/example:translate-x-0.5 group-hover/example:-translate-y-0.5 group-hover/example:text-foreground motion-reduce:transition-none" />
              </a>
            </article>
          )}
        </For>
      </div>
    </div>
  );
}
