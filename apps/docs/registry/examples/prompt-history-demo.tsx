import { Button } from "@ashlar-ui/ui/components/button";
import { Input } from "@ashlar-ui/ui/components/input";
import { createSignal } from "solid-js";
import { PromptHistory, type PromptNode } from "@ashlar-ui/ui/components/prompt-history";

const INITIAL_NODES: PromptNode[] = [
  {
    id: "p1",
    parentId: null,
    text: "Summarize the Q4 latency regression in checkout API.",
    timestamp: "10:02",
    responseSummary: "Identified p99 spike from 180ms to 640ms after cache key change.",
  },
  {
    id: "p2a",
    parentId: "p1",
    text: "Draft a quick rollback PR for the cache key prefix.",
    timestamp: "10:05",
    responseSummary: "Proposed reverting prefix helper in cache.ts.",
  },
  {
    id: "p3a",
    parentId: "p2a",
    text: "Add a regression test covering miss storms.",
    timestamp: "10:07",
    responseSummary: "Added concurrency unit test for singleflight guard.",
  },
  {
    id: "p2b",
    parentId: "p1",
    text: "Keep the new key format and add dual-read warming instead.",
    timestamp: "10:09",
    responseSummary: "Outlined 24h dual-read backfill with zero cold misses.",
  },
  {
    id: "p3b",
    parentId: "p2b",
    text: "Estimate Redis memory overhead for dual-read over 24h.",
    timestamp: "10:12",
    responseSummary: "Peak +14% RAM (~1.8 GB), safe within current 16 GB cluster.",
  },
];

export default function PromptHistoryDemo() {
  const [nodes, setNodes] = createSignal<PromptNode[]>(INITIAL_NODES);
  const [activeLeafId, setActiveLeafId] = createSignal("p3b");
  const [nextPrompt, setNextPrompt] = createSignal("");
  let seq = 4;

  const deepestLeaf = (startId: string): string => {
    let cur = startId;
    while (true) {
      const child = nodes().find((n) => n.parentId === cur);
      if (!child) return cur;
      cur = child.id;
    }
  };

  const handleBranchEdit = (sourceId: string, text: string) => {
    const src = nodes().find((n) => n.id === sourceId);
    if (!src) return;
    const id = `p${seq++}`;
    const next: PromptNode = {
      id,
      parentId: src.parentId,
      text,
      timestamp: "now",
      responseSummary: "Branched response ready on this version.",
    };
    setNodes((prev) => [...prev, next]);
    setActiveLeafId(id);
  };

  const appendFollowUp = (e: SubmitEvent) => {
    e.preventDefault();
    const text = nextPrompt().trim();
    if (!text) return;
    const id = `p${seq++}`;
    setNodes((prev) => [
      ...prev,
      {
        id,
        parentId: activeLeafId(),
        text,
        timestamp: "now",
        responseSummary: "Continued on active branch.",
      },
    ]);
    setActiveLeafId(id);
    setNextPrompt("");
  };

  return (
    <div class="w-full min-w-0 mx-auto max-w-2xl space-y-3 p-4">
      <PromptHistory
        nodes={nodes()}
        activeLeafId={activeLeafId()}
        labels={{
          heading: "Prompt rail",
          active: "Active",
          faded: "Previous",
          edit: "Edit & branch",
          saveBranch: "Branch version",
          cancel: "Cancel",
          switchBranch: "Switch here",
          editPlaceholder: "Revise prompt to fork a new version…",
          versionTag: (v) => `v${v}`,
          branchCount: (n) => `${n} branch${n === 1 ? "" : "es"}`,
          empty: "No prompts yet.",
        }}
        onSelectNode={(id) => setActiveLeafId(deepestLeaf(id))}
        onBranchEdit={handleBranchEdit}
      />
      <form onSubmit={appendFollowUp} class="flex gap-2">
        <Input
          size="sm"
          type="text"
          value={nextPrompt()}
          placeholder="Append a follow-up prompt on the active branch…"
          aria-label="Follow-up prompt"
          onInput={(e) => setNextPrompt(e.currentTarget.value)}
          class="min-w-0 flex-1"
        />
        <Button size="sm" variant="default" type="submit">
          Send
        </Button>
      </form>
    </div>
  );
}
