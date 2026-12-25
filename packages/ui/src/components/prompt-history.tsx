import { cn } from "../lib/utils";
import { Textarea } from "./textarea";
import { Button } from "./button";
import { createSignal, createMemo, Show, For } from "solid-js";

export type PromptNode = {
  id: string;
  parentId: string | null;
  text: string;
  timestamp?: string;
  responseSummary?: string;
};
export type PromptHistoryLabels = {
  heading: string;
  active: string;
  faded: string;
  edit: string;
  saveBranch: string;
  cancel: string;
  switchBranch: string;
  editPlaceholder: string;
  versionTag: (v: number) => string;
  branchCount: (count: number) => string;
  empty: string;
};
export type PromptHistoryProps = {
  /** Classes for the root element. */
  class?: string;
  nodes: PromptNode[];
  activeLeafId: string;
  labels: PromptHistoryLabels;
  onSelectNode: (nodeId: string) => void;
  onBranchEdit: (sourceNodeId: string, nextText: string) => void;
};

type RailRow = {
  node: PromptNode;
  lane: number;
  active: boolean;
  version: number;
  siblings: number;
  hasIncoming: boolean;
  hasChildSameLane: boolean;
  forkLanes: number[];
  passLanes: { lane: number; active: boolean }[];
};

const LANE_W = 18;
const PAD_X = 12;
const NODE_Y = 20;
const laneX = (lane: number) => PAD_X + lane * LANE_W;

function buildRail(
  nodes: PromptNode[],
  activeLeafId: string,
): { rows: RailRow[]; maxLane: number } {
  const byId = new Map<string, PromptNode>();
  const kids = new Map<string | null, PromptNode[]>();
  for (const n of nodes) {
    byId.set(n.id, n);
    const list = kids.get(n.parentId) ?? [];
    list.push(n);
    kids.set(n.parentId, list);
  }
  const activePath = new Set<string>();
  let cur: string | null = activeLeafId;
  while (cur && !activePath.has(cur)) {
    activePath.add(cur);
    cur = byId.get(cur)?.parentId ?? null;
  }

  const rows: RailRow[] = [];
  const rowIndexById = new Map<string, number>();
  let nextLane = 1;
  let maxLane = 0;

  const visit = (
    node: PromptNode,
    lane: number,
    parentRow: number,
    version: number,
    siblings: number,
  ) => {
    const idx = rows.length;
    rowIndexById.set(node.id, idx);
    if (lane > maxLane) maxLane = lane;
    const active = activePath.has(node.id);
    const row: RailRow = {
      node,
      lane,
      active,
      version,
      siblings,
      hasIncoming: parentRow !== -1,
      hasChildSameLane: false,
      forkLanes: [],
      passLanes: [],
    };
    rows.push(row);

    if (parentRow !== -1) {
      const pRow = rows[parentRow];
      if (pRow) {
        if (lane === pRow.lane) {
          pRow.hasChildSameLane = true;
        } else {
          pRow.forkLanes.push(lane);
        }
        for (let k = parentRow + 1; k < idx; k++) {
          const mid = rows[k];
          if (mid && !mid.passLanes.some((p) => p.lane === lane)) {
            mid.passLanes.push({ lane, active });
          }
        }
      }
    }

    const raw = kids.get(node.id) ?? [];
    const ordered = [...raw].sort(
      (a, b) => Number(activePath.has(b.id)) - Number(activePath.has(a.id)),
    );
    ordered.forEach((child, i) => {
      const ver = raw.findIndex((r) => r.id === child.id) + 1;
      const childLane = i === 0 ? (activePath.has(child.id) ? 0 : lane) : nextLane++;
      visit(child, childLane, idx, ver, raw.length);
    });
  };

  const roots = kids.get(null) ?? [];
  const orderedRoots = [...roots].sort(
    (a, b) => Number(activePath.has(b.id)) - Number(activePath.has(a.id)),
  );
  orderedRoots.forEach((root, i) => {
    const ver = roots.findIndex((r) => r.id === root.id) + 1;
    const lane = i === 0 ? 0 : nextLane++;
    visit(root, lane, i === 0 ? -1 : 0, ver, roots.length);
  });

  return { rows, maxLane };
}

export function PromptHistory(props: PromptHistoryProps) {
  const [editingId, setEditingId] = createSignal<string | null>(null);
  const [draft, setDraft] = createSignal("");
  const layout = createMemo(() => buildRail(props.nodes, props.activeLeafId));
  const railW = createMemo(() => PAD_X * 2 + layout().maxLane * LANE_W);

  const startEdit = (node: PromptNode) => {
    setEditingId(node.id);
    setDraft(node.text);
  };
  const commitEdit = (id: string) => {
    const next = draft().trim();
    if (!next) return;
    props.onBranchEdit(id, next);
    setEditingId(null);
  };

  return (
    <section
      data-slot="prompt-history"
      data-visualization=""
      class={cn(
        "w-full rounded-xl border border-border/60 bg-card shadow-sm text-foreground",
        props.class,
      )}
    >
      <header class="flex items-center justify-between gap-2 border-b border-border px-3.5 py-2">
        <span class="text-ui-sm font-medium text-foreground">{props.labels.heading}</span>
        <span class="text-ui-sm tabular-nums text-muted-foreground">
          {props.labels.branchCount(layout().maxLane + 1)}
        </span>
      </header>
      <Show
        when={layout().rows.length > 0}
        fallback={
          <p class="px-3.5 py-6 text-center text-ui-sm text-muted-foreground">
            {props.labels.empty}
          </p>
        }
      >
        <ol class="divide-y divide-border/50 px-2 py-1">
          <For each={layout().rows}>
            {(row) => {
              const nx = () => laneX(row.lane);
              const isEditing = () => editingId() === row.node.id;
              return (
                <li class="flex items-stretch gap-2">
                  <div class="relative shrink-0" style={{ width: `${railW()}px` }}>
                    <svg
                      width={railW()}
                      height="100%"
                      aria-hidden="true"
                      class="block h-full w-full overflow-visible"
                    >
                      <For each={row.passLanes}>
                        {(p) => (
                          <line
                            x1={laneX(p.lane)}
                            y1="0"
                            x2={laneX(p.lane)}
                            y2="100%"
                            stroke="currentColor"
                            stroke-width={p.active ? "2" : "1.5"}
                            stroke-dasharray={p.active ? undefined : "3 3"}
                            class={p.active ? "text-foreground" : "text-muted-foreground/45"}
                          />
                        )}
                      </For>
                      <Show when={row.hasIncoming}>
                        <line
                          x1={nx()}
                          y1="0"
                          x2={nx()}
                          y2={NODE_Y}
                          stroke="currentColor"
                          stroke-width={row.active ? "2" : "1.5"}
                          stroke-dasharray={row.active ? undefined : "3 3"}
                          class={row.active ? "text-foreground" : "text-muted-foreground/45"}
                        />
                      </Show>
                      <Show when={row.hasChildSameLane}>
                        <line
                          x1={nx()}
                          y1={NODE_Y}
                          x2={nx()}
                          y2="100%"
                          stroke="currentColor"
                          stroke-width={row.active ? "2" : "1.5"}
                          stroke-dasharray={row.active ? undefined : "3 3"}
                          class={row.active ? "text-foreground" : "text-muted-foreground/45"}
                        />
                      </Show>
                      <For each={row.forkLanes}>
                        {(fl) => (
                          <>
                            <path
                              d={`M ${nx()} ${NODE_Y} C ${nx()} ${NODE_Y + 12}, ${laneX(fl)} ${NODE_Y + 8}, ${laneX(fl)} ${NODE_Y + 20}`}
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.5"
                              stroke-dasharray="3 3"
                              class="text-muted-foreground/45"
                            />
                            <line
                              x1={laneX(fl)}
                              y1={NODE_Y + 20}
                              x2={laneX(fl)}
                              y2="100%"
                              stroke="currentColor"
                              stroke-width="1.5"
                              stroke-dasharray="3 3"
                              class="text-muted-foreground/45"
                            />
                          </>
                        )}
                      </For>
                      <circle
                        cx={nx()}
                        cy={NODE_Y}
                        r={row.active ? 4.5 : 3.5}
                        class={
                          row.active
                            ? "fill-primary stroke-card"
                            : "fill-card stroke-muted-foreground/60"
                        }
                        stroke-width="1.5"
                      />
                    </svg>
                  </div>
                  <div
                    class={`min-w-0 flex-1 py-2 pr-1.5 transition-opacity motion-reduce:transition-none ${row.active || isEditing() ? "text-foreground" : "text-muted-foreground hover:text-foreground focus-within:text-foreground"}`}
                  >
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div class="flex items-center gap-1.5 text-ui-sm">
                        <span
                          class={`rounded px-1.5 py-0.5 text-ui-sm tabular-nums ${row.active ? "bg-muted font-medium text-foreground" : "bg-muted/60 text-muted-foreground"}`}
                        >
                          {props.labels.versionTag(row.version)}
                        </span>
                        <span class={row.active ? "text-foreground" : "text-muted-foreground"}>
                          {row.active ? props.labels.active : props.labels.faded}
                        </span>
                        <Show when={row.node.timestamp}>
                          <span class="tabular-nums text-muted-foreground">
                            {row.node.timestamp}
                          </span>
                        </Show>
                      </div>
                      <div class="flex items-center gap-2 text-ui-sm">
                        <Show when={!row.active}>
                          <Button
                            size="sm"
                            variant="ghost"
                            type="button"
                            onClick={() => props.onSelectNode(row.node.id)}
                          >
                            {props.labels.switchBranch}
                          </Button>
                        </Show>
                        <Show when={!isEditing()}>
                          <Button
                            size="sm"
                            variant="ghost"
                            type="button"
                            onClick={() => startEdit(row.node)}
                          >
                            {props.labels.edit}
                          </Button>
                        </Show>
                      </div>
                    </div>
                    <Show
                      when={isEditing()}
                      fallback={
                        <button
                          type="button"
                          onClick={() => !row.active && props.onSelectNode(row.node.id)}
                          aria-current={row.active ? "true" : undefined}
                          class="mt-1 block w-full text-left outline-none focus-key:underline"
                        >
                          <p class="text-ui text-foreground">{row.node.text}</p>
                          <Show when={row.node.responseSummary}>
                            <p class="mt-0.5 truncate text-ui-sm text-muted-foreground">
                              {row.node.responseSummary}
                            </p>
                          </Show>
                        </button>
                      }
                    >
                      <div class="mt-1.5 space-y-2">
                        <Textarea
                          rows={2}
                          autofocus
                          value={draft()}
                          placeholder={props.labels.editPlaceholder}
                          aria-label={props.labels.editPlaceholder}
                          onInput={(e) => setDraft(e.currentTarget.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") setEditingId(null);
                            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                              e.preventDefault();
                              commitEdit(row.node.id);
                            }
                          }}
                          class="w-full rounded-lg border border-border bg-muted px-2.5 py-1.5 text-ui text-foreground outline-none focus-key:underline"
                        />
                        <div class="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            type="button"
                            onClick={() => commitEdit(row.node.id)}
                          >
                            {props.labels.saveBranch}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            type="button"
                            onClick={() => setEditingId(null)}
                          >
                            {props.labels.cancel}
                          </Button>
                        </div>
                      </div>
                    </Show>
                  </div>
                </li>
              );
            }}
          </For>
        </ol>
      </Show>
    </section>
  );
}
