import { cn } from "../lib/utils";
import { Button } from "./button";
import { createSignal, createMemo, createEffect, Show, For } from "solid-js";
import type { JSX } from "@solidjs/web";

export type PermissionGrant = "once" | "hour" | "always";
export type PermissionStatus = "pending" | "granted" | "denied";

export interface PermissionEffect {
  action: string;
  target: string;
}

export interface PermissionRequestLabels {
  who: string;
  why: string;
  whatHappens: string;
  allowOnce: string;
  allowHour: string;
  allowAlways: string;
  deny: string;
  revoke: string;
  reopen: string;
  showDetails: string;
  hideDetails: string;
  denied: string;
  expired: string;
  grants: Record<PermissionGrant, string>;
  remainingMinutes: (minutes: number) => string;
}

export interface PermissionRequestProps {
  id: string;
  agent: string;
  agentRole?: string;
  right: string;
  scope?: string;
  reason: string;
  effects: PermissionEffect[];
  status: PermissionStatus;
  grant?: PermissionGrant;
  expiresAt?: number;
  labels: PermissionRequestLabels;
  onAllow: (id: string, grant: PermissionGrant) => void;
  onDeny: (id: string) => void;
  onRevoke: (id: string) => void;
  class?: string;
}

export function PermissionRequest(props: PermissionRequestProps): JSX.Element {
  const [detailsOpen, setDetailsOpen] = createSignal(false);
  const [now, setNow] = createSignal(Date.now());

  const isPending = createMemo(() => props.status === "pending");
  const isExpanded = createMemo(() => isPending() || detailsOpen());
  const initials = createMemo(() => props.agent.trim().slice(0, 2).toUpperCase());

  const remainingText = createMemo(() => {
    if (props.status !== "granted" || props.grant !== "hour" || !props.expiresAt) return undefined;
    const diffMs = props.expiresAt - now();
    if (diffMs <= 0) return props.labels.expired;
    return props.labels.remainingMinutes(Math.max(1, Math.ceil(diffMs / 60000)));
  });

  createEffect(
    () => props.status,
    () => {
      setDetailsOpen(false);
    },
  );

  createEffect(
    () => props.status === "granted" && props.grant === "hour" && !!props.expiresAt,
    (counting) => {
      if (!counting) return;
      setNow(Date.now());
      const timer = setInterval(() => setNow(Date.now()), 1000);
      return () => clearInterval(timer);
    },
  );

  return (
    <section
      data-slot="permission-request"
      data-visualization=""
      aria-label={`${props.agent}: ${props.right}`}
      class={cn(
        "rounded-xl border border-border/60 bg-card shadow-sm text-foreground transition-all duration-200 motion-reduce:transition-none",
        props.class,
      )}
    >
      <div
        class={`flex items-center justify-between gap-2 px-3 transition-all duration-200 motion-reduce:transition-none ${isPending() ? "pt-3 pb-2" : "py-2"}`}
      >
        <div class="flex min-w-0 items-center gap-2">
          <Show
            when={!isPending()}
            fallback={
              <span
                aria-hidden="true"
                class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-ui-sm font-medium text-foreground"
              >
                {initials()}
              </span>
            }
          >
            <span
              class={`inline-flex shrink-0 items-center gap-1 rounded-lg bg-muted px-2 py-0.5 text-ui-sm font-medium ${props.status === "granted" ? "text-foreground" : "text-destructive-text"}`}
            >
              <span aria-hidden="true">{props.status === "granted" ? "✓" : "✕"}</span>
              <span>
                {props.status === "granted" && props.grant
                  ? props.labels.grants[props.grant]
                  : props.labels.denied}
              </span>
              <Show when={remainingText()}>
                {(rem) => <span class="tabular-nums text-muted-foreground">· {rem()}</span>}
              </Show>
            </span>
          </Show>
          <div class="flex min-w-0 items-baseline gap-1.5">
            <span class="truncate text-ui font-medium text-foreground">{props.right}</span>
            <Show when={props.scope && isPending()}>
              <span class="hidden shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-ui-sm text-muted-foreground sm:inline">
                {props.scope}
              </span>
            </Show>
            <Show when={!isPending()}>
              <span class="hidden truncate text-ui-sm text-muted-foreground sm:inline">
                {props.agent}
              </span>
            </Show>
          </div>
        </div>

        <Show when={!isPending()}>
          <div class="flex shrink-0 items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              type="button"
              aria-expanded={detailsOpen() ? "true" : "false"}
              onClick={() => setDetailsOpen((o) => !o)}
            >
              {detailsOpen() ? props.labels.hideDetails : props.labels.showDetails}
            </Button>
            <Button
              size="sm"
              variant="outline"
              type="button"
              onClick={() => props.onRevoke(props.id)}
              class={`rounded-lg border border-border bg-card px-2.5 py-0.5 text-ui-sm font-medium focus:outline-none focus-key:underline ${props.status === "granted" ? "text-destructive-text" : "text-foreground"}`}
            >
              {props.status === "granted" ? props.labels.revoke : props.labels.reopen}
            </Button>
          </div>
        </Show>
      </div>

      <div
        inert={!isExpanded()}
        class={`grid transition-[grid-template-rows,opacity] duration-200 motion-reduce:transition-none ${isExpanded() ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"}`}
      >
        <div class="overflow-hidden">
          <div class="space-y-2.5 px-3 pb-3">
            <div class="grid gap-2 text-ui-sm sm:grid-cols-2">
              <div>
                <div class="text-muted-foreground">{props.labels.who}</div>
                <div class="font-medium text-foreground">
                  {props.agent}
                  <Show when={props.agentRole}>
                    <span class="font-normal text-muted-foreground"> · {props.agentRole}</span>
                  </Show>
                </div>
              </div>
              <div>
                <div class="text-muted-foreground">{props.labels.why}</div>
                <div class="text-foreground">{props.reason}</div>
              </div>
            </div>

            <div class="space-y-1">
              <div class="text-ui-sm text-muted-foreground">{props.labels.whatHappens}</div>
              <ul class="divide-y divide-border rounded-lg border border-border bg-muted">
                <For each={props.effects}>
                  {(effect, _index) => (
                    <li class="flex flex-wrap items-baseline justify-between gap-2 px-3 py-1.5 text-ui-sm">
                      <span class="text-foreground">{effect.action}</span>
                      <span class="min-w-0 break-all font-mono text-muted-foreground">
                        {effect.target}
                      </span>
                    </li>
                  )}
                </For>
              </ul>
            </div>

            <Show when={isPending()}>
              <div class="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <Button
                  size="sm"
                  variant="outline"
                  type="button"
                  onClick={() => props.onDeny(props.id)}
                  class="text-destructive-text"
                >
                  {props.labels.deny}
                </Button>
                <div class="flex flex-wrap items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    type="button"
                    onClick={() => props.onAllow(props.id, "always")}
                  >
                    {props.labels.allowAlways}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    type="button"
                    onClick={() => props.onAllow(props.id, "hour")}
                  >
                    {props.labels.allowHour}
                  </Button>
                  <Button
                    size="sm"
                    variant="default"
                    type="button"
                    onClick={() => props.onAllow(props.id, "once")}
                  >
                    {props.labels.allowOnce}
                  </Button>
                </div>
              </div>
            </Show>
          </div>
        </div>
      </div>
    </section>
  );
}
