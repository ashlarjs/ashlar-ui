import type { JSX } from "@solidjs/web";
import { createMemo, For, omit, Show } from "solid-js";
import { CheckIcon } from "../icons";
import { cn } from "../lib/utils";
import { useLabels } from "./locale-provider";

/*
 * Features down the side, plans across the top, a mark where they meet.
 *
 *   <ComparisonTable
 *     plans={[{ id: "basic", name: "Basic" }, { id: "pro", name: "Pro", highlighted: true }]}
 *     features={[{ label: "Real-time quotes", values: { basic: false, pro: true } }]}
 *   />
 *
 * `true` draws the included mark, `false` / `null` the excluded dash, anything else (a string, a
 * number, an element) is shown as is. `sections` groups rows under a heading row instead of
 * `features`. The header band and row hairlines match SimpleTable and Table.
 */

export type ComparisonValue = boolean | null | undefined | JSX.Element;

export type ComparisonPlan = {
  id: string;
  name: JSX.Element;
  /** A line under the name: a price, a seat count. */
  detail?: JSX.Element;
  /** A short tag after the name, e.g. "Popular". */
  badge?: JSX.Element;
  /** Raise the column with a neutral fill. `highlight` on the table wins. */
  highlighted?: boolean;
};

export type ComparisonFeature = {
  /** Stable key; defaults to the label when it is a string. */
  id?: string;
  label: JSX.Element;
  /** A muted line under the label. */
  hint?: JSX.Element;
  /** One value per plan id. */
  values: Record<string, ComparisonValue>;
};

export type ComparisonSection = {
  id?: string;
  /** Heading row above the section's features. */
  label?: JSX.Element;
  features: readonly ComparisonFeature[];
};

export type ComparisonTableProps = Omit<JSX.HTMLAttributes<HTMLTableElement>, "children"> & {
  plans: readonly ComparisonPlan[];
  features?: readonly ComparisonFeature[];
  /** Features grouped under heading rows. Used instead of `features`. */
  sections?: readonly ComparisonSection[];
  /** Header of the feature column. Default "Feature". */
  featureHeader?: JSX.Element;
  /** Plan id to raise; overrides `highlighted` on the plans. */
  highlight?: string;
  /** Keep the header row in view while the table scrolls inside `maxHeight`. */
  stickyHeader?: boolean;
  /** Keep the feature column in view while the table scrolls sideways. */
  stickyFeatureColumn?: boolean;
  /** Height of the scrolling surface, e.g. `320` or `"50vh"`. */
  maxHeight?: number | string;
  /** Class for the framed, scrolling surface around the table. */
  containerClass?: string;
  /** Screen-reader words for the marks. Default "Included" / "Not included". */
  markLabels?: { included: string; notIncluded: string };
};

/* Opaque surfaces, so sticky cells hide scrolling content cleanly. */
const band = "bg-[color-mix(in_oklab,var(--foreground)_3.5%,var(--card))]";
const bandRaised = "bg-[color-mix(in_oklab,var(--foreground)_7%,var(--card))]";
const rowHover = "hover:bg-[color-mix(in_oklab,var(--foreground)_3%,var(--card))]";
const raisedFill = "bg-[color-mix(in_oklab,var(--foreground)_4%,var(--card))]";


export function ComparisonMark(props: { value: ComparisonValue; labels?: { included: string; notIncluded: string } }) {
  const labels = useLabels("comparisonTable", () => props.labels);
  return (
    <Show
      when={props.value !== true}
      fallback={
        <span data-slot="comparison-table-included" class="inline-flex align-middle text-foreground">
          <CheckIcon aria-hidden="true" class="size-4" />
          <span class="sr-only">{labels().included}</span>
        </span>
      }
    >
      <Show when={props.value !== false && props.value != null} fallback={
        <span data-slot="comparison-table-excluded" class="inline-flex align-middle text-fg-tertiary">
          <span aria-hidden="true">—</span>
          <span class="sr-only">{labels().notIncluded}</span>
        </span>
      }>
        <span data-slot="comparison-table-value">{props.value}</span>
      </Show>
    </Show>
  );
}

export function ComparisonTable(props: ComparisonTableProps) {
  const labels = useLabels("comparisonTable");
  const rest = omit(
    props,
    "plans", "features", "sections", "featureHeader", "highlight", "stickyHeader", "stickyFeatureColumn", "maxHeight",
    "containerClass", "markLabels", "class",
  );
  // Plans, features and sections may hold JSX; read them once per change.
  const plans = createMemo(() => props.plans);
  const groups = createMemo<readonly ComparisonSection[]>(() => props.sections ?? [{ features: props.features ?? [] }]);
  const highlighted = (plan: ComparisonPlan) => (props.highlight !== undefined ? plan.id === props.highlight : !!plan.highlighted);
  const maxHeight = () => (typeof props.maxHeight === "number" ? `${props.maxHeight}px` : props.maxHeight);

  return (
    <div data-slot="comparison-table-container" class={cn("frame-xl overflow-hidden bg-card p-px shadow-border", props.containerClass)}>
      <div class="overflow-auto overscroll-x-contain rounded-inner" style={maxHeight() ? { "max-height": maxHeight() } : undefined}>
        <table
          data-slot="comparison-table"
          class={cn("w-full table-fixed border-separate border-spacing-0 bg-card text-start text-ui", props.class)}
          {...rest}
        >
          <thead data-slot="comparison-table-header">
            <tr>
              <th
                scope="col"
                class={cn(
                  // Columns share the width; with three plans or more the labels keep 11rem.
                  plans().length > 2 && "w-44",
                  "border-b border-border px-4 py-2.5 text-start align-bottom font-medium text-muted-foreground",
                  band,
                  props.stickyHeader && "sticky top-0 z-20",
                  props.stickyFeatureColumn && "sticky start-0 z-30",
                )}
              >
                {props.featureHeader ?? labels().feature}
              </th>
              <For each={plans()}>
                {(plan) => (
                  <th
                    scope="col"
                    data-highlighted={highlighted(plan) || undefined}
                    class={cn(
                      "border-b border-border px-4 py-2.5 text-start align-bottom font-medium text-foreground",
                      highlighted(plan) ? bandRaised : band,
                      props.stickyHeader && "sticky top-0 z-20",
                    )}
                  >
                    <span class="flex min-w-0 items-center gap-1.5">
                      <span class={cn("truncate", highlighted(plan) && "font-semibold")}>{plan.name}</span>
                      <Show when={plan.badge}>
                        <span class="shrink-0 rounded-full bg-fill-active px-1.5 text-ui-2xs leading-4 font-medium text-foreground">
                          {plan.badge}
                        </span>
                      </Show>
                    </span>
                    <Show when={plan.detail}>
                      <span class="block text-ui-sm font-normal text-muted-foreground tabular-nums">{plan.detail}</span>
                    </Show>
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody data-slot="comparison-table-body">
            <For each={groups()}>
              {(group, g) => (
                <>
                  <Show when={group.label}>
                    <tr data-slot="comparison-table-section">
                      <th
                        scope="colgroup"
                        colspan={plans().length + 1}
                        class="border-b border-border bg-card px-4 pt-3 pb-2 text-start align-middle text-ui-sm font-medium text-muted-foreground"
                      >
                        <span class={cn(props.stickyFeatureColumn && "sticky start-4")}>{group.label}</span>
                      </th>
                    </tr>
                  </Show>
                  <For each={group.features}>
                    {(feature, f) => {
                      const end = () => g() === groups().length - 1 && f() === group.features.length - 1;
                      return (
                        <tr data-slot="comparison-table-row" class={cn("group/table-row transition-colors duration-150", rowHover)}>
                          <th
                            scope="row"
                            class={cn(
                              "bg-card px-4 py-3 text-start align-middle font-normal text-foreground transition-colors duration-150 group-hover/table-row:bg-[color-mix(in_oklab,var(--foreground)_3%,var(--card))]",
                              !end() && "border-b border-border",
                              props.stickyFeatureColumn && "sticky start-0 z-10",
                            )}
                          >
                            <span class="block">{feature.label}</span>
                            <Show when={feature.hint}>
                              <span class="block text-ui-sm text-muted-foreground">{feature.hint}</span>
                            </Show>
                          </th>
                          <For each={plans()}>
                            {(plan) => (
                              <td
                                data-highlighted={highlighted(plan) || undefined}
                                class={cn(
                                  "px-4 py-3 text-start align-middle text-foreground tabular-nums",
                                  !end() && "border-b border-border",
                                  highlighted(plan) ? raisedFill : "bg-transparent",
                                )}
                              >
                                <ComparisonMark value={feature.values[plan.id]} labels={props.markLabels} />
                              </td>
                            )}
                          </For>
                        </tr>
                      );
                    }}
                  </For>
                </>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </div>
  );
}
