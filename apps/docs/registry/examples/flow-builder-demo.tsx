import { createSignal, onCleanup } from "solid-js";
import {
  FlowBuilder,
  type FlowInsertTarget,
  type FlowNode,
  type FlowTrace,
} from "@ashlar-ui/ui/components/flow-builder";

const INITIAL_FLOW: FlowNode[] = [
  {
    id: "t1",
    kind: "trigger",
    title: "Support ticket created",
    detail: "Webhook: tickets.created",
  },
  { id: "a1", kind: "action", title: "Score ticket urgency", detail: "Classifier v2" },
  {
    id: "c1",
    kind: "condition",
    title: "Is priority urgent?",
    branches: [
      {
        id: "br-yes",
        name: "If urgent",
        nodes: [
          { id: "a2", kind: "action", title: "Page on-call engineer", detail: "Pager channel" },
        ],
      },
      {
        id: "br-no",
        name: "Else standard",
        nodes: [{ id: "a3", kind: "action", title: "Send triage reply", detail: "Support inbox" }],
      },
    ],
  },
  { id: "a4", kind: "action", title: "Record SLA metric", detail: "Analytics sink" },
];

const LABELS = {
  heading: "Ticket Routing Flow",
  testRun: "Test run",
  running: "Tracing...",
  addStep: "Insert step here",
  addAction: "Action",
  addCondition: "If / else",
  deleteStep: "Remove step",
  stepPlaceholder: "Describe this step...",
  confirmAdd: "Insert",
  cancel: "Cancel",
  triggerTag: "Trigger",
  actionTag: "Action",
  conditionTag: "If / else",
};

const EMPTY_TRACE: FlowTrace = { running: false, visitedNodeIds: [], visitedEdgeKeys: [] };

export default function FlowBuilderDemo() {
  const [nodes, setNodes] = createSignal<FlowNode[]>(INITIAL_FLOW);
  const [trace, setTrace] = createSignal<FlowTrace>(EMPTY_TRACE);
  const [branchPick, setBranchPick] = createSignal(0);
  const timers: Array<ReturnType<typeof setTimeout>> = [];
  let seq = 10;

  const clearTimers = () => {
    while (timers.length) clearTimeout(timers.pop());
  };
  onCleanup(clearTimers);

  const makeNode = (kind: "action" | "condition", title: string): FlowNode =>
    kind === "condition"
      ? {
          id: `n${seq++}`,
          kind,
          title,
          branches: [
            { id: `b${seq++}`, name: "If true", nodes: [] },
            { id: `b${seq++}`, name: "Else", nodes: [] },
          ],
        }
      : { id: `n${seq++}`, kind, title };

  const insertInTree = (list: FlowNode[], target: FlowInsertTarget, node: FlowNode): FlowNode[] => {
    if (target.branchId === null) {
      const next = [...list];
      next.splice(target.index, 0, node);
      return next;
    }
    return list.map((item) =>
      item.branches
        ? {
            ...item,
            branches: item.branches.map((br) => {
              if (br.id === target.branchId) {
                const next = [...br.nodes];
                next.splice(target.index, 0, node);
                return { ...br, nodes: next };
              }
              return { ...br, nodes: insertInTree(br.nodes, target, node) };
            }),
          }
        : item,
    );
  };

  const mapTree = (list: FlowNode[], fn: (n: FlowNode) => FlowNode | null): FlowNode[] =>
    list.flatMap((n) => {
      const updated = fn(n);
      if (!updated) return [];
      return updated.branches
        ? [
            {
              ...updated,
              branches: updated.branches.map((b) => ({ ...b, nodes: mapTree(b.nodes, fn) })),
            },
          ]
        : [updated];
    });

  const collectSteps = (
    list: FlowNode[],
    prefix: string,
    pickIdx: number,
  ): Array<{ kind: "node" | "edge"; key: string }> => {
    const out: Array<{ kind: "node" | "edge"; key: string }> = [];
    if (prefix !== "root") out.push({ kind: "edge", key: `${prefix}:0` });
    list.forEach((node, i) => {
      out.push({ kind: "node", key: node.id });
      if (node.kind === "condition" && node.branches && node.branches.length > 0) {
        const chosen = node.branches[pickIdx % node.branches.length];
        if (chosen) out.push(...collectSteps(chosen.nodes, `b:${chosen.id}`, pickIdx));
      }
      if (i < list.length - 1 || prefix !== "root")
        out.push({ kind: "edge", key: `${prefix}:${i + 1}` });
    });
    return out;
  };

  const runTest = () => {
    clearTimers();
    const pick = branchPick();
    setBranchPick((p) => p + 1);
    const seqSteps = collectSteps(nodes(), "root", pick);
    const visitedNodes: string[] = [];
    const visitedEdges: string[] = [];
    setTrace({ running: true, visitedNodeIds: [], visitedEdgeKeys: [] });

    seqSteps.forEach((step, idx) => {
      const id = setTimeout(() => {
        if (step.kind === "node") {
          visitedNodes.push(step.key);
          setTrace({
            running: true,
            activeNodeId: step.key,
            visitedNodeIds: [...visitedNodes],
            visitedEdgeKeys: [...visitedEdges],
          });
        } else {
          visitedEdges.push(step.key);
          setTrace({
            running: true,
            activeEdgeKey: step.key,
            visitedNodeIds: [...visitedNodes],
            visitedEdgeKeys: [...visitedEdges],
          });
        }
      }, idx * 380);
      timers.push(id);
    });

    timers.push(
      setTimeout(
        () => {
          setTrace({
            running: false,
            visitedNodeIds: [...visitedNodes],
            visitedEdgeKeys: [...visitedEdges],
          });
        },
        seqSteps.length * 380 + 180,
      ),
    );
  };

  return (
    <div class="w-full min-w-0 max-w-2xl mx-auto p-4 flex flex-col gap-3">
      <FlowBuilder
        nodes={nodes()}
        trace={trace()}
        labels={LABELS}
        onInsertNode={(target, kind, title) =>
          setNodes((prev) => insertInTree(prev, target, makeNode(kind, title)))
        }
        onRenameNode={(id, title) =>
          setNodes((prev) => mapTree(prev, (n) => (n.id === id ? { ...n, title } : n)))
        }
        onDeleteNode={(id) => setNodes((prev) => mapTree(prev, (n) => (n.id === id ? null : n)))}
        onRenameBranch={(nodeId, branchId, name) =>
          setNodes((prev) =>
            mapTree(prev, (n) =>
              n.id === nodeId && n.branches
                ? {
                    ...n,
                    branches: n.branches.map((b) => (b.id === branchId ? { ...b, name } : b)),
                  }
                : n,
            ),
          )
        }
        onTestRun={runTest}
      />
    </div>
  );
}
