import { SpanTimeline } from "../lib/span-timeline";
type Span = {
  id: string;
  label: string;
  start: number;
  duration: number;
  detail?: string;
  lane?: string;
  parentId?: string;
  parents?: readonly string[];
  wait?: boolean;
  running?: boolean;
  cost?: number;
  tokens?: number;
};
export type TraceWaterfallProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  spans: readonly Span[];
  format: (value: number) => string;
  now?: number;
  hint?: string;
};
export function TraceWaterfall(props: TraceWaterfallProps) {
  return (
    <div data-slot="trace-waterfall" class={props.class}>
      <SpanTimeline mode="trace" {...props} />
    </div>
  );
}
