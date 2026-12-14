import { Dynamic } from "@solidjs/web";
import { lazy, Loading, Show, type Component } from "solid-js";

// oxlint-disable-next-line typescript/no-explicit-any -- demos take their own props
type DemoComponent = Component<any>;
/** Loads one demo module; each is its own chunk. */
export type DemoLoader = () => Promise<{ default: DemoComponent }>;

const components = new Map<string, DemoComponent>();

/**
 * Renders one demo ("button" or "button/sizes") from its loader; remounts when the key changes.
 * Pages pass their own loaders (generated component pages), so a page ships only its demos;
 * pages that pick from all of them use demoLoader() from ./demos.
 */
export function Demo(props: {
  id: string;
  load: DemoLoader | undefined;
  options?: object;
  framed?: boolean;
  dir?: "rtl";
}) {
  const component = () => {
    const load = props.load;
    if (!load) return undefined;
    let c = components.get(props.id);
    if (!c) components.set(props.id, (c = lazy(load)));
    return c;
  };
  return (
    // data-demo: the component keeps its own focus ring here.
    <div
      data-demo
      dir={props.dir}
      class={
        props.framed
          ? "flex min-h-40 items-center justify-center overflow-auto rounded-xl bg-shell p-5 sm:p-8"
          : "contents"
      }
    >
      <Show
        when={component()}
        keyed
        fallback={<p class="text-ui-sm text-muted-foreground">No demo for {props.id}</p>}
      >
        {(C) => (
          <Loading>
            <Dynamic component={C} {...props.options} />
          </Loading>
        )}
      </Show>
    </div>
  );
}
