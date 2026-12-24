import { SpanTimeline } from "../lib/span-timeline";
type Span = {
  id: string;
  label: string;
  start: number;
  duration: number;
  detail?: string;
  lane: string;
  parents?: readonly string[];
  wait?: boolean;
  running?: boolean;
  cost?: number;
  tokens?: number;
};
export type AgentFlameGraphProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  spans: readonly Span[];
  format: (value: number) => string;
  now?: number;
  hint?: string;
  reset: string;
  searchLabel?: string;
  metrics?: { time: string; tokens: string; cost: string; formatCost: (n: number) => string };
};
export function AgentFlameGraph(props: AgentFlameGraphProps) {
  return (
    <div data-slot="agent-flame-graph" class={props.class}>
      <SpanTimeline mode="flame" {...props} />
    </div>
  );
}
