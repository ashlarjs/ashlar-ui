import { cn } from "../lib/utils";
import { SegmentedControl } from "./segmented-control";
import { Input } from "./input";
import { Button } from "./button";
import { createSignal, createMemo, Show, For, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface MemoryItem {
  id: string;
  category: string;
  content: string;
  paused: boolean;
  updatedAt?: string;
}

export interface MemoryPanelLabels {
  title: string;
  masterOn: string;
  masterOff: string;
  masterPausedNotice: string;
  allCategories: string;
  editAction: string;
  saveAction: string;
  cancelAction: string;
  pauseAction: string;
  resumeAction: string;
  forgetAction: string;
  pausedBadge: string;
  emptyState: string;
  trayActiveSuffix: string;
  trayPausedSuffix: string;
  forgottenPrefix: string;
  undoAction: string;
  dismissAction: string;
}

export interface MemoryPanelProps {
  enabled: boolean;
  memories: MemoryItem[];
  categories?: string[];
  activeCategory?: string;
  undoItem?: MemoryItem | null;
  labels?: Partial<MemoryPanelLabels>;
  class?: string;
  onToggleEnabled?: (enabled: boolean) => void;
  onCategoryChange?: (category: string) => void;
  onEdit?: (id: string, content: string) => void;
  onTogglePause?: (id: string, paused: boolean) => void;
  onForget?: (id: string) => void;
  onUndo?: (item: MemoryItem) => void;
  onDismissUndo?: () => void;
}

const DEFAULT_LABELS: MemoryPanelLabels = {
  title: "Assistant memory",
  masterOn: "Memory on",
  masterOff: "Memory off",
  masterPausedNotice: "Memory is switched off. Saved items are kept but not used.",
  allCategories: "All",
  editAction: "Edit",
  saveAction: "Save",
  cancelAction: "Cancel",
  pauseAction: "Pause",
  resumeAction: "Resume",
  forgetAction: "Forget",
  pausedBadge: "Paused",
  emptyState: "No memories in this category.",
  trayActiveSuffix: "active",
  trayPausedSuffix: "paused",
  forgottenPrefix: "Forgot",
  undoAction: "Undo",
  dismissAction: "Dismiss",
};

export function MemoryPanel(props: MemoryPanelProps): JSX.Element {
  const [localCategory, setLocalCategory] = createSignal("all");
  const [editingId, setEditingId] = createSignal<string | null>(null);
  const [editDraft, setEditDraft] = createSignal("");
  const [localUndo, setLocalUndo] = createSignal<MemoryItem | null>(null);
  let undoTimer: ReturnType<typeof setTimeout> | undefined;

  onCleanup(() => {
    if (undoTimer) clearTimeout(undoTimer);
  });

  const t = createMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }));
  const currentCategory = createMemo(() => props.activeCategory ?? localCategory());
  const activeUndo = createMemo(() =>
    props.undoItem !== undefined ? props.undoItem : localUndo(),
  );

  const categoryList = createMemo(() => {
    const order = props.categories ? [...props.categories] : [];
    const counts = new Map<string, number>();
    for (const item of props.memories) {
      if (!order.includes(item.category)) order.push(item.category);
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return order.map((name) => ({ name, count: counts.get(name) ?? 0 }));
  });

  const groupedMemories = createMemo(() => {
    const cat = currentCategory();
    const map = new Map<string, MemoryItem[]>();
    for (const item of props.memories) {
      if (cat !== "all" && item.category !== cat) continue;
      const list = map.get(item.category);
      if (list) list.push(item);
      else map.set(item.category, [item]);
    }
    return Array.from(map.entries()).map(([category, items]) => ({ category, items }));
  });

  const counts = createMemo(() => {
    let active = 0;
    let paused = 0;
    for (const m of props.memories) {
      if (m.paused) paused += 1;
      else active += 1;
    }
    return { active, paused };
  });

  const selectCategory = (cat: string) => {
    if (props.activeCategory === undefined) setLocalCategory(cat);
    props.onCategoryChange?.(cat);
  };

  const commitEdit = (id: string) => {
    const next = editDraft().trim();
    if (next) props.onEdit?.(id, next);
    setEditingId(null);
  };

  const triggerForget = (item: MemoryItem) => {
    if (editingId() === item.id) setEditingId(null);
    if (props.undoItem === undefined) {
      if (undoTimer) clearTimeout(undoTimer);
      setLocalUndo(item);
      undoTimer = setTimeout(() => setLocalUndo(null), 8000);
    }
    props.onForget?.(item.id);
  };

  const triggerUndo = (item: MemoryItem) => {
    if (undoTimer) clearTimeout(undoTimer);
    setLocalUndo(null);
    props.onUndo?.(item);
  };

  const dismissUndo = () => {
    if (undoTimer) clearTimeout(undoTimer);
    setLocalUndo(null);
    props.onDismissUndo?.();
  };

  return (
    <section
      data-slot="memory-panel"
      data-visualization=""
      class={cn(
        "flex flex-col rounded-xl border border-border/60 bg-card shadow-sm text-foreground",
        props.class,
      )}
    >
      <header class="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5">
        <h2 class="text-ui font-semibold text-foreground">{t().title}</h2>
        <Button
          size="sm"
          variant="ghost"
          type="button"
          role="switch"
          aria-checked={props.enabled ? "true" : "false"}
          onClick={() => props.onToggleEnabled?.(!props.enabled)}
        >
          <span class={props.enabled ? "font-medium text-success-text" : "text-muted-foreground"}>
            {props.enabled ? t().masterOn : t().masterOff}
          </span>
          <span
            class={`inline-flex h-5 w-9 items-center rounded-full border border-border p-0.5 transition-colors ${props.enabled ? "bg-primary justify-end" : "bg-muted justify-start"}`}
            aria-hidden="true"
          >
            <span
              class={`h-3.5 w-3.5 rounded-full ${props.enabled ? "bg-primary-foreground" : "bg-card border border-border"}`}
            />
          </span>
        </Button>
      </header>
      <Show when={!props.enabled}>
        <p class="border-b border-border bg-muted px-3 py-2 text-ui-sm text-muted-foreground">
          {t().masterPausedNotice}
        </p>
      </Show>
      <div class="px-3 py-2">
        <SegmentedControl
          size="sm"
          pill={false}
          ariaLabel={t().title}
          value={currentCategory()}
          options={[
            { value: "all", label: `${t().allCategories} ${props.memories.length}` },
            ...categoryList().map((cat) => ({
              value: cat.name,
              label: `${cat.name} ${cat.count}`,
            })),
          ]}
          onChange={(v) => selectCategory(v)}
        />
      </div>
      <div
        class={`flex flex-col divide-y divide-border overflow-y-auto max-h-96 ${props.enabled ? "" : "opacity-65"}`}
      >
        <Show
          when={groupedMemories().length > 0}
          fallback={
            <p class="px-3 py-6 text-center text-ui-sm text-muted-foreground">{t().emptyState}</p>
          }
        >
          <For each={groupedMemories()}>
            {(group, groupIndex) => (
              <div data-index={groupIndex()} class="flex flex-col gap-1.5 px-3 py-2.5">
                <div class="flex items-center justify-between text-ui-sm">
                  <h3 class="font-semibold text-muted-foreground">{group.category}</h3>
                  <span class="tabular-nums text-muted-foreground">{group.items.length}</span>
                </div>
                <ul class="flex flex-col gap-1.5">
                  <For each={group.items}>
                    {(item, itemIndex) => (
                      <li
                        data-index={itemIndex()}
                        class="flex flex-col gap-1.5 rounded-lg border border-border bg-muted px-2.5 py-2"
                      >
                        <Show
                          when={editingId() === item.id}
                          fallback={
                            <div class="flex flex-wrap items-start justify-between gap-2">
                              <div class="min-w-0 flex-1">
                                <p
                                  class={`text-ui break-words ${item.paused ? "text-muted-foreground line-through" : "text-foreground"}`}
                                >
                                  {item.content}
                                </p>
                                <div class="mt-0.5 flex flex-wrap items-center gap-2 text-ui-sm text-muted-foreground">
                                  <Show when={item.paused}>
                                    <span>{t().pausedBadge}</span>
                                  </Show>
                                  <Show when={item.updatedAt}>
                                    <span class="tabular-nums">{item.updatedAt}</span>
                                  </Show>
                                </div>
                              </div>
                              <div class="flex items-center gap-2 shrink-0 text-ui-sm">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  type="button"
                                  onClick={() => {
                                    setEditingId(item.id);
                                    setEditDraft(item.content);
                                  }}
                                >
                                  {t().editAction}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  type="button"
                                  aria-pressed={item.paused ? "true" : "false"}
                                  onClick={() => props.onTogglePause?.(item.id, !item.paused)}
                                >
                                  {item.paused ? t().resumeAction : t().pauseAction}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  type="button"
                                  onClick={() => triggerForget(item)}
                                  class="text-destructive-text"
                                >
                                  {t().forgetAction}
                                </Button>
                              </div>
                            </div>
                          }
                        >
                          <div class="flex flex-wrap items-center gap-1.5">
                            <Input
                              size="sm"
                              type="text"
                              value={editDraft()}
                              onInput={(e) => setEditDraft(e.currentTarget.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") commitEdit(item.id);
                                if (e.key === "Escape") setEditingId(null);
                              }}
                              class="min-w-0 flex-1"
                            />
                            <Button
                              size="sm"
                              variant="default"
                              type="button"
                              onClick={() => commitEdit(item.id)}
                            >
                              {t().saveAction}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              type="button"
                              onClick={() => setEditingId(null)}
                            >
                              {t().cancelAction}
                            </Button>
                          </div>
                        </Show>
                      </li>
                    )}
                  </For>
                </ul>
              </div>
            )}
          </For>
        </Show>
      </div>
      <footer
        class="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted px-3 py-2 rounded-b-lg text-ui-sm"
        role="status"
        aria-live="polite"
      >
        <Show
          when={activeUndo()}
          fallback={
            <div class="flex items-center gap-3 tabular-nums text-muted-foreground">
              <span>
                <strong class="text-foreground">{counts().active}</strong> {t().trayActiveSuffix}
              </span>
              <span>
                <strong class="text-foreground">{counts().paused}</strong> {t().trayPausedSuffix}
              </span>
            </div>
          }
        >
          {(entry) => (
            <>
              <span class="min-w-0 flex-1 truncate text-foreground">
                {t().forgottenPrefix}: “{entry().content}”
              </span>
              <div class="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="default"
                  type="button"
                  onClick={() => triggerUndo(entry())}
                >
                  {t().undoAction}
                </Button>
                <Button size="sm" variant="ghost" type="button" onClick={dismissUndo}>
                  {t().dismissAction}
                </Button>
              </div>
            </>
          )}
        </Show>
      </footer>
    </section>
  );
}
