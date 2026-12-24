import { cn } from "../lib/utils";
import { NetworkDiagram, type DiagramNode, type DiagramEdge } from "../lib/network-diagram";

export type FallbackChainProps = {
  /** Classes for the root element. */
  class?: string;
  title: string;
  request: DiagramNode;
  attempts: readonly (DiagramNode & { failed: boolean })[];
  response: DiagramNode;
};
export function FallbackChain(p: FallbackChainProps) {
  const tried = () => {
    const i = p.attempts.findIndex((a) => !a.failed);
    return i < 0 ? p.attempts : p.attempts.slice(0, i + 1);
  };
  const winner = () => tried().find((a) => !a.failed);
  return (
    <div data-slot="fallback-chain" class={cn("grid min-w-0 gap-2 text-ui-sm", p.class)}>
      <NetworkDiagram
        title={p.title}
        layout="columns"
        nodes={[
          p.request,
          ...tried().map((a) => ({ ...a, warning: a.failed })),
          ...(winner() ? [p.response] : []),
        ]}
        edges={[
          ...tried().map((a) => ({
            from: p.request.id,
            to: a.id,
            warning: a.failed,
            muted: a.failed,
          })),
          ...(winner() ? [{ from: winner()!.id, to: p.response.id, active: true }] : []),
        ]}
      />
    </div>
  );
}
