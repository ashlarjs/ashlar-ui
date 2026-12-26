import { omit } from "solid-js";
import { Badge, type BadgeProps } from "./badge";
import { useLabels, type UiMessages } from "./locale-provider";

export type AgentStatusValue = "working" | "waiting" | "failed" | "done" | "idle";

const VARIANT = {
  working: "info",
  waiting: "warning-soft",
  failed: "destructive-soft",
  done: "success-soft",
  idle: "outline",
} as const satisfies Record<AgentStatusValue, BadgeProps["variant"]>;

export type AgentStatusProps = Omit<
  BadgeProps,
  "variant" | "count" | "max" | "dot" | "live" | "children"
> & {
  status: AgentStatusValue;
  /** Per-instance override of the status words. */
  labels?: Partial<UiMessages["agentStatus"]>;
};

/** What an agent is doing, as one word in one colour, the same wherever an agent appears. */
export function AgentStatus(props: AgentStatusProps) {
  const labels = useLabels("agentStatus", () => props.labels);
  const rest = omit(props, "status", "labels", "size");
  return (
    <Badge
      data-slot="agent-status"
      data-status={props.status}
      variant={VARIANT[props.status]}
      size={props.size ?? "sm"}
      {...rest}
    >
      {labels()[props.status]}
    </Badge>
  );
}
