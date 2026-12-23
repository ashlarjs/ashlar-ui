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
export type AgentTimingProps = {
  title: string;
  spans: readonly Span[];
  format: (value: number) => string;
  now?: number;
  hint?: string;
};
export function AgentTiming(props: AgentTimingProps) {
  return (
    <div data-slot="agent-timing">
      <SpanTimeline mode="timing" {...props} />
    </div>
  );
}
