import { createSignal, For } from "solid-js";
import { ArrowUpRightIcon } from "@ashlar-ui/ui/icons";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";
import { Demo } from "@/components/docs/demo";
import { localize, ui, type Locale } from "@/lib/i18n";

type Example = { demo: string; title: string; name: string };
type Collection = { value: string; label: string; examples: Example[] };

export default function LandingGallery(props: { locale: Locale; groups: Collection[] }) {
  const t = ui(props.locale);
  const [current, setCurrent] = createSignal(props.groups[0].value);
  const active = () => props.groups.find(group => group.value === current())!;
  return (
    <div class="mt-7">
      <SegmentedControl
        ariaLabel={t.liveTitle}
        value={current()}
        onChange={setCurrent}
        options={props.groups.map(({ value, label }) => ({ value, label }))}
        class="max-w-full max-sm:[&_button]:px-2"
      />
      <div class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <For each={active().examples}>
          {(item) => (
            <article class="group/example flex min-w-0 flex-col sm:max-lg:last:col-span-2">
              <div class="flex min-h-64 flex-1 items-center justify-center rounded-2xl bg-shell p-5 sm:max-lg:[&_[data-demo]>*]:max-w-sm">
                <Demo id={item.demo} />
              </div>
              <a href={localize("/docs/" + item.name + "/", props.locale)}
                class="flex items-center justify-between gap-3 rounded-md px-1 py-3 text-sm font-medium outline-none underline-offset-4 hover:underline focus-visible:underline focus-visible:decoration-1.5">
                <span lang="en">{item.title}</span>
                <ArrowUpRightIcon class="size-4 text-muted-foreground transition-transform group-hover/example:translate-x-0.5 group-hover/example:-translate-y-0.5 motion-reduce:transition-none" />
              </a>
            </article>
          )}
        </For>
      </div>
    </div>
  );
}
