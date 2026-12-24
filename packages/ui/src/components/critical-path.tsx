import { SpanTimeline } from "../lib/span-timeline";
type Span = {
  id: string;
  label: string;
  start: number;
  duration: number;
  detail?: string;
  lane?: string;
  parents?: readonly string[];
  wait?: boolean;
  running?: boolean;
  cost?: number;
  tokens?: number;
};
export type CriticalPathProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  spans: readonly Span[];
  format: (value: number) => string;
  now?: number;
  hint?: string;
  reset: string;
};
export function CriticalPath(props: CriticalPathProps) {
  return (
    <div data-slot="critical-path" class={props.class}>
      <SpanTimeline mode="critical" {...props} />
    </div>
  );
}
