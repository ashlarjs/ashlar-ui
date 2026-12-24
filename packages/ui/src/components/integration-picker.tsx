import { cn } from "../lib/utils";
import { Button } from "./button";
import { Input } from "./input";
import { createMemo, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export type IntegrationPickerProps = {
  /** Classes for the root element. */
  class?: string;
  items: readonly {
    id: string;
    name: string;
    glyph: string;
    category: string;
    summary: string;
    capabilities: readonly string[];
    status: "connected" | "disconnected" | "error";
    account?: string;
    endpoint?: string;
    lastSynced?: string;
    statusDetail?: string;
  }[];
  selectedId: string | null;
  query: string;
  onSelect: (id: string) => void;
  onQueryChange: (query: string) => void;
  onConnect: (id: string) => void;
  onDisconnect: (id: string) => void;
  onConfigure?: (id: string) => void;
  labels: {
    title: string;
    searchPlaceholder: string;
    searchLabel: string;
    clearSearch: string;
    listLabel: string;
    empty: string;
    serviceTileTitle: string;
    connectionTileTitle: string;
    capabilitiesLabel: string;
    accountLabel: string;
    endpointLabel: string;
    lastSyncedLabel: string;
    notConnectedValue: string;
    statusConnected: string;
    statusDisconnected: string;
    statusError: string;
    connectAction: string;
    reconnectAction: string;
    configureAction: string;
    disconnectAction: string;
  };
};

export function IntegrationPicker(props: IntegrationPickerProps): JSX.Element {
  const filtered = createMemo(() => {
    const q = props.query.trim().toLowerCase();
    if (!q) return props.items;
    return props.items.filter((it) =>
      `${it.name} ${it.category} ${it.summary} ${it.account ?? ""} ${it.capabilities.join(" ")}`
        .toLowerCase()
        .includes(q),
    );
  });

  const picked = createMemo(() => {
    const list = filtered();
    return list.find((it) => it.id === props.selectedId) ?? list[0] ?? null;
  });

  const statusTone = (status: "connected" | "disconnected" | "error") =>
    status === "connected"
      ? "text-success-text"
      : status === "error"
        ? "text-destructive-text"
        : "text-muted-foreground";

  const statusText = (status: "connected" | "disconnected" | "error") =>
    status === "connected"
      ? props.labels.statusConnected
      : status === "error"
        ? props.labels.statusError
        : props.labels.statusDisconnected;

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && props.query) {
      e.preventDefault();
      props.onQueryChange("");
      return;
    }
    const list = filtered();
    if (!list.length) return;
    const cur = picked();
    const idx = cur ? list.findIndex((it) => it.id === cur.id) : -1;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = list[(idx + 1) % list.length];
      if (next) props.onSelect(next.id);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = list[(idx - 1 + list.length) % list.length];
      if (prev) props.onSelect(prev.id);
    } else if (e.key === "Enter" && cur) {
      e.preventDefault();
      if (cur.status === "connected" && props.onConfigure) props.onConfigure(cur.id);
      else if (cur.status !== "connected") props.onConnect(cur.id);
    }
  };

  return (
    <section
      data-slot="integration-picker"
      data-visualization=""
      aria-label={props.labels.title}
      onKeyDown={handleKeyDown}
      class={cn(
        "w-full max-w-2xl overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm text-ui text-foreground",
        props.class,
      )}
    >
      <div class="flex items-center gap-2 border-b border-border px-3 py-2.5">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          aria-hidden="true"
          class="h-4 w-4 shrink-0 text-muted-foreground"
        >
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5L14 14" stroke-linecap="round" />
        </svg>
        <Input
          size="sm"
          type="text"
          value={props.query}
          onInput={(e) => props.onQueryChange(e.currentTarget.value)}
          placeholder={props.labels.searchPlaceholder}
          aria-label={props.labels.searchLabel}
          class="min-w-0 flex-1"
        />
        <Show when={props.query.length > 0}>
          <Button
            size="sm"
            variant="ghost"
            type="button"
            onClick={() => props.onQueryChange("")}
            class="shrink-0"
          >
            {props.labels.clearSearch}
          </Button>
        </Show>
        <span class="shrink-0 rounded-lg bg-muted px-2 py-0.5 text-ui-sm text-muted-foreground tabular-nums">
          {filtered().length}/{props.items.length}
        </span>
      </div>
      <div class="grid grid-cols-1 divide-y divide-border md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] md:divide-x md:divide-y-0">
        <div
          role="listbox"
          aria-label={props.labels.listLabel}
          class="flex max-h-80 flex-col gap-1 overflow-y-auto p-2"
        >
          <For
            each={filtered()}
            fallback={
              <p class="px-2 py-8 text-center text-ui-sm text-muted-foreground">
                {props.labels.empty}
              </p>
            }
          >
            {(item, index) => {
              const active = () => picked()?.id === item.id;
              return (
                <button
                  type="button"
                  role="option"
                  tabindex={active() ? 0 : -1}
                  aria-selected={active() ? "true" : "false"}
                  data-index={index()}
                  onClick={() => props.onSelect(item.id)}
                  class={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors motion-reduce:transition-none outline-none focus-key:underline ${active() ? "bg-muted text-foreground" : "text-foreground hover:bg-muted/60"}`}
                >
                  <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-ui-sm font-medium">
                    {item.glyph}
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="block truncate font-medium">{item.name}</span>
                    <span class="block truncate text-ui-sm text-muted-foreground">
                      {item.category}
                    </span>
                  </span>
                  <span
                    class={`inline-flex shrink-0 items-center gap-1.5 text-ui-sm ${statusTone(item.status)}`}
                  >
                    <span class="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                    <span class="hidden sm:inline">{statusText(item.status)}</span>
                  </span>
                </button>
              );
            }}
          </For>
        </div>
        <div class="flex flex-col gap-2.5 p-3">
          <Show
            when={picked() !== null}
            fallback={
              <div class="flex min-h-56 items-center justify-center rounded-lg bg-muted p-6 text-ui-sm text-muted-foreground">
                {props.labels.empty}
              </div>
            }
          >
            <div class="flex flex-col gap-2 rounded-lg border border-border bg-muted p-3">
              <div class="flex items-center justify-between gap-2">
                <span class="text-ui-sm text-muted-foreground">
                  {props.labels.serviceTileTitle}
                </span>
                <span class="rounded-lg border border-border bg-card px-2 py-0.5 text-ui-sm text-muted-foreground">
                  {picked()?.category}
                </span>
              </div>
              <div class="flex items-center gap-2.5">
                <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card font-medium">
                  {picked()?.glyph}
                </span>
                <div class="min-w-0 flex-1">
                  <div class="truncate font-medium text-foreground">{picked()?.name}</div>
                  <p class="text-ui-sm text-muted-foreground">{picked()?.summary}</p>
                </div>
              </div>
              <div
                class="flex flex-wrap items-center gap-1.5 pt-1"
                aria-label={props.labels.capabilitiesLabel}
              >
                <For each={picked()?.capabilities ?? []}>
                  {(cap, index) => (
                    <span
                      data-index={index()}
                      class="rounded-lg border border-border bg-card px-2 py-0.5 text-ui-sm text-foreground"
                    >
                      {cap}
                    </span>
                  )}
                </For>
              </div>
            </div>
            <div class="flex flex-col gap-2.5 rounded-lg border border-border bg-muted p-3">
              <div class="flex items-center justify-between gap-2">
                <span class="text-ui-sm text-muted-foreground">
                  {props.labels.connectionTileTitle}
                </span>
                <span
                  class={`inline-flex items-center gap-1.5 text-ui-sm font-medium ${statusTone(picked()?.status ?? "disconnected")}`}
                >
                  <span class="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
                  {statusText(picked()?.status ?? "disconnected")}
                </span>
              </div>
              <dl class="grid grid-cols-2 gap-x-3 gap-y-1.5 text-ui-sm">
                <div>
                  <dt class="text-muted-foreground">{props.labels.accountLabel}</dt>
                  <dd class="truncate text-foreground">
                    {picked()?.account ?? props.labels.notConnectedValue}
                  </dd>
                </div>
                <div>
                  <dt class="text-muted-foreground">{props.labels.lastSyncedLabel}</dt>
                  <dd class="truncate text-foreground tabular-nums">
                    {picked()?.lastSynced ?? props.labels.notConnectedValue}
                  </dd>
                </div>
                <div class="col-span-2">
                  <dt class="text-muted-foreground">{props.labels.endpointLabel}</dt>
                  <dd class="truncate text-foreground">
                    {picked()?.endpoint ?? props.labels.notConnectedValue}
                  </dd>
                </div>
              </dl>
              <Show when={Boolean(picked()?.statusDetail)}>
                <p
                  class={`text-ui-sm ${picked()?.status === "error" ? "text-destructive-text" : "text-muted-foreground"}`}
                >
                  {picked()?.statusDetail}
                </p>
              </Show>
              <div class="flex flex-wrap items-center gap-2 pt-0.5">
                <Show
                  when={picked()?.status === "connected"}
                  fallback={
                    <Button
                      size="sm"
                      variant="default"
                      type="button"
                      onClick={() => {
                        const cur = picked();
                        if (cur) props.onConnect(cur.id);
                      }}
                    >
                      {picked()?.status === "error"
                        ? props.labels.reconnectAction
                        : props.labels.connectAction}
                    </Button>
                  }
                >
                  <Show when={Boolean(props.onConfigure)}>
                    <Button
                      size="sm"
                      variant="default"
                      type="button"
                      onClick={() => {
                        const cur = picked();
                        if (cur && props.onConfigure) props.onConfigure(cur.id);
                      }}
                    >
                      {props.labels.configureAction}
                    </Button>
                  </Show>
                  <Button
                    size="sm"
                    variant="outline"
                    type="button"
                    onClick={() => {
                      const cur = picked();
                      if (cur) props.onDisconnect(cur.id);
                    }}
                    class="text-destructive-text"
                  >
                    {props.labels.disconnectAction}
                  </Button>
                </Show>
              </div>
            </div>
          </Show>
        </div>
      </div>
    </section>
  );
}
