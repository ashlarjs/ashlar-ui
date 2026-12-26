import { createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { cn } from "../lib/utils";
import { AgentStatus, type AgentStatusValue } from "./agent-status";
import { Avatar } from "./avatar";
import { Badge } from "./badge";
import { BrandIcon, type BrandIconSource } from "./brand-icon";
import { Button } from "./button";
import { useLabels, type UiMessages } from "./locale-provider";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";
import { ToolMark, ToolStack, type AgentTool } from "./tool-stack";

/*
 * People and the agents they own. People spread out in a row; a team made only of agents hangs in a
 * column under its owner, so a wide team stays narrow. Without room for the row, everyone hangs and
 * the chart becomes an indented list. A waiting agent's request travels up the line to its owner.
 */

export type OrgMember = {
  id: string;
  label: string;
  /** Id of the person or agent it reports to. Leave it out at the top. */
  owner?: string;
  /** Job title. An agent shows its model instead, when it has one. */
  role?: string;
  /** Default: `agent` when it has a model, tools or a status, else `person`. */
  kind?: "person" | "agent";
  /** What it is doing or looks after, shown when opened. */
  detail?: string;
  /** A person's picture. Initials without it. */
  src?: string;
  model?: string;
  modelIcon?: BrandIconSource;
  tools?: readonly AgentTool[];
  status?: AgentStatusValue;
  /** What a waiting agent asks its owner. */
  request?: string;
};

export type AgentOrgChartProps = {
  title: string;
  members: readonly OrgMember[];
  /** Shows Approve on a waiting agent's request. */
  onApprove?: (id: string) => void;
  /** Shows Decline on a waiting agent's request. */
  onDecline?: (id: string) => void;
  /** Per-instance override of the built-in words. */
  labels?: Partial<UiMessages["agentOrgChart"]>;
  /** Classes for the root element. */
  class?: string;
};

const isAgent = (m: OrgMember) =>
  m.kind ? m.kind === "agent" : !!(m.model || m.status || m.tools?.length);

/** Tells agents apart, in turn. Red and yellow are left to the statuses. */
const MARK = [
  "[&_[data-slot=avatar-mark]]:text-tag-blue-text",
  "[&_[data-slot=avatar-mark]]:text-tag-purple-text",
  "[&_[data-slot=avatar-mark]]:text-tag-green-text",
  "[&_[data-slot=avatar-mark]]:text-tag-pink-text",
  "[&_[data-slot=avatar-mark]]:text-tag-brown-text",
];

const CARD = 184;
const LIST_CARD = 320;
const PERSON_HEIGHT = 56;
const AGENT_HEIGHT = 88;
const GAP = 16;
const LEVEL_GAP = 40;
const HANG_GAP = 12;
const INDENT = 20;
const RAIL = 10;
const CORNER = 8;

type Place = { x: number; y: number; height: number; depth: number };
type Link = { from: string; to: string; path: string };

/** Each member's boss, with unknown owners and loops cut so everyone is drawn exactly once. */
function owners(members: ReadonlyMap<string, OrgMember>) {
  const result = new Map<string, string | undefined>();
  for (const m of members.values()) {
    let owner = m.owner !== undefined && members.has(m.owner) ? m.owner : undefined;
    for (let up = owner; up !== undefined; up = result.get(up))
      if (up === m.id) {
        owner = undefined;
        break;
      }
    result.set(m.id, owner);
  }
  return result;
}

/** Card positions and the lines between them, each drawn from the member up to its owner. */
export function layoutOrgChart(list: readonly OrgMember[], asList = false) {
  const members = new Map<string, OrgMember>();
  for (const m of list) if (!members.has(m.id)) members.set(m.id, m);
  const owner = owners(members);
  const team = new Map<string | undefined, string[]>();
  for (const id of members.keys()) {
    const key = owner.get(id);
    team.set(key, [...(team.get(key) ?? []), id]);
  }
  const people = new Map<string, boolean>();
  const hasPeople = (id: string): boolean => {
    if (!people.has(id))
      people.set(id, !isAgent(members.get(id)!) || (team.get(id) ?? []).some(hasPeople));
    return people.get(id)!;
  };

  const places = new Map<string, Place>();
  const links: Link[] = [];
  const order: string[] = [];

  /** Places a member and everyone below it; returns the space they take. */
  function place(id: string, x: number, y: number, depth: number): { right: number; bottom: number } {
    const height = isAgent(members.get(id)!) ? AGENT_HEIGHT : PERSON_HEIGHT;
    const own: Place = { x, y, height, depth };
    places.set(id, own);
    order.push(id);
    const below = team.get(id) ?? [];
    let right = x + CARD;
    let bottom = y + height;
    if (!below.length) return { right, bottom };

    if (!asList && below.some(hasPeople)) {
      const top = y + height + LEVEL_GAP;
      let next = x;
      for (const child of below) {
        const size = place(child, next, top, depth + 1);
        right = size.right;
        bottom = Math.max(bottom, size.bottom);
        next = right + GAP;
      }
      own.x = (places.get(below[0]!)!.x + places.get(below.at(-1)!)!.x) / 2;
      // Stand right above a report that is almost in the middle, so its line stays straight.
      const near = below.map((b) => places.get(b)!.x).find((at) => Math.abs(at - own.x) < CARD / 4);
      if (near !== undefined) own.x = near;
      const center = own.x + CARD / 2;
      const turn = top - LEVEL_GAP / 2;
      for (const child of below) {
        const from = places.get(child)!.x + CARD / 2;
        const r = Math.min(CORNER, Math.abs(center - from) / 2);
        const side = Math.sign(center - from);
        links.push({
          from: child,
          to: id,
          path: side
            ? `M${from} ${top}V${turn + r}Q${from} ${turn} ${from + side * r} ${turn}H${center - side * r}Q${center} ${turn} ${center} ${turn - r}V${y + height}`
            : `M${from} ${top}V${y + height}`,
        });
      }
      return { right, bottom };
    }

    for (const child of below) {
      const top = bottom + HANG_GAP;
      const size = place(child, x + INDENT, top, depth + 1);
      const middle = top + places.get(child)!.height / 2;
      const rail = x + RAIL;
      links.push({
        from: child,
        to: id,
        path: `M${x + INDENT} ${middle}H${rail + CORNER}Q${rail} ${middle} ${rail} ${middle - CORNER}V${y + height}`,
      });
      right = Math.max(right, size.right);
      bottom = size.bottom;
    }
    return { right, bottom };
  }

  let width = 0;
  let height = 0;
  for (const root of team.get(undefined) ?? []) {
    const size = place(
      root,
      !asList && width ? width + GAP : 0,
      asList && height ? height + HANG_GAP * 2 : 0,
      0,
    );
    width = Math.max(width, size.right);
    height = Math.max(height, size.bottom);
  }
  return { members, owner, team, places, links, order, width, height };
}

export function AgentOrgChart(props: AgentOrgChartProps) {
  const labels = useLabels("agentOrgChart", () => props.labels);
  const statusWords = useLabels("agentStatus");
  let box!: HTMLDivElement;
  const [room, setRoom] = createSignal(Infinity);
  const [open, setOpen] = createSignal<string>();
  const [hovered, setHovered] = createSignal<string>();

  onSettled(() => {
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(([entry]) => setRoom(entry!.contentRect.width));
    watch.observe(box);
    return () => watch.disconnect();
  });

  const wide = createMemo(() => layoutOrgChart(props.members));
  const asList = createMemo(() => room() > 0 && wide().width > room());
  const chart = createMemo(() => (asList() ? layoutOrgChart(props.members, true) : wide()));

  const all = createMemo(() => [...chart().members.values()]);
  const agents = createMemo(() => all().filter(isAgent));
  const waiting = createMemo(() => agents().filter((m) => m.status === "waiting"));
  const summary = () =>
    [
      labels().people(all().length - agents().length),
      labels().working(agents().filter((m) => m.status === "working").length, agents().length),
    ].join(" · ");

  /** Everyone from a member up to the top, itself first. */
  const line = (id: string | undefined) => {
    const ids: string[] = [];
    for (let up = id; up !== undefined && chart().members.has(up); up = chart().owner.get(up))
      ids.push(up);
    return ids;
  };
  /** The nearest person above an agent, who answers its requests. */
  const answers = (id: string) =>
    line(id)
      .slice(1)
      .find((up) => !isAgent(chart().members.get(up)!));
  /** Members a request passes on its way up: the agent and any lead below the person. */
  const asking = createMemo(() => {
    const ids = new Set<string>();
    for (const m of waiting()) {
      const person = answers(m.id);
      if (person === undefined) continue;
      for (const up of line(m.id)) {
        if (up === person) break;
        ids.add(up);
      }
    }
    return ids;
  });
  const traced = createMemo(() => new Set(line(hovered() ?? open())));

  const showNext = () => {
    const ids = waiting().map((m) => m.id);
    const next = ids[(ids.indexOf(open() ?? "") + 1) % ids.length];
    if (next === undefined) return;
    box.querySelector(`[data-member="${CSS.escape(next)}"]`)?.scrollIntoView({ block: "nearest" });
    setOpen(next);
  };

  function Request(p: { member: OrgMember; named?: boolean }) {
    const answer = (reply?: (id: string) => void) => {
      // The pressed button goes away with the request, so hand focus back to the card first.
      const from = open();
      if (from !== undefined)
        box
          .querySelector<HTMLElement>(`[data-member="${CSS.escape(from)}"]`)
          ?.focus({ preventScroll: true });
      setOpen(undefined);
      reply?.(p.member.id);
    };
    return (
      <div
        data-slot="agent-org-chart-request"
        class="grid gap-2 rounded-lg bg-warning-subtle p-2.5 text-ui-sm [overflow-wrap:anywhere]"
      >
        <div class="grid gap-0.5">
          <span class="font-medium text-warning-text">
            {p.named ? labels().asks(p.member.label) : statusWords().waiting}
          </span>
          <Show when={p.member.request}>
            <span class="text-foreground">{p.member.request}</span>
          </Show>
        </div>
        <Show when={props.onApprove || props.onDecline}>
          <div class="flex gap-1.5">
            <Show when={props.onApprove}>
              <Button
                size="sm"
                aria-label={labels().approveFor(p.member.label)}
                onClick={() => answer(props.onApprove)}
              >
                {labels().approve}
              </Button>
            </Show>
            <Show when={props.onDecline}>
              <Button
                size="sm"
                variant="secondary"
                aria-label={labels().declineFor(p.member.label)}
                onClick={() => answer(props.onDecline)}
              >
                {labels().decline}
              </Button>
            </Show>
          </div>
        </Show>
      </div>
    );
  }

  function Member(p: { id: string }) {
    // Hold the last value: a removed member is read once more before its card goes.
    const member = createMemo<OrgMember>(
      (last) => chart().members.get(p.id) ?? last ?? { id: p.id, label: "" },
    );
    const place = createMemo<Place>(
      (last) => chart().places.get(p.id) ?? last ?? { x: 0, y: 0, height: 0, depth: 0 },
    );
    const agent = () => isAgent(member());
    const requests = createMemo(() => waiting().filter((m) => answers(m.id) === p.id));
    const boss = () => chart().members.get(chart().owner.get(p.id) ?? "");
    const team = () => (chart().team.get(p.id) ?? []).map((id) => chart().members.get(id)!);
    const subtitle = () => (agent() ? (member().model ?? member().role) : member().role);
    const name = () =>
      [
        member().label,
        subtitle(),
        agent() && member().status && statusWords()[member().status!],
        requests().length > 0 && labels().waiting(requests().length),
        boss() && labels().reportsTo(boss()!.label),
      ]
        .filter(Boolean)
        .join(", ");
    const tint = () => MARK[Math.max(0, agents().findIndex((m) => m.id === p.id)) % MARK.length];
    return (
      <li
        data-slot="agent-org-chart-member"
        class="absolute animate-rise stagger"
        style={{
          "inset-inline-start": `${place().x}px`,
          top: `${place().y}px`,
          height: `${place().height}px`,
          width: asList() ? `min(${LIST_CARD}px, calc(100% - ${place().x}px))` : `${CARD}px`,
          "--stagger": place().depth,
        }}
      >
        <Popover
          side={asList() ? "bottom" : "right"}
          align="start"
          open={open() === p.id}
          onOpenChange={(next) => setOpen((now) => (next ? p.id : now === p.id ? undefined : now))}
        >
          <PopoverTrigger
            type="button"
            data-member={p.id}
            data-kind={agent() ? "agent" : "person"}
            data-status={member().status}
            aria-label={name()}
            onPointerEnter={(e: PointerEvent) => e.pointerType !== "touch" && setHovered(p.id)}
            onPointerLeave={() => setHovered(undefined)}
            class="flex size-full cursor-pointer flex-col rounded-xl bg-card text-start shadow-raised transition-shadow duration-instant outline-none hover:shadow-raised-hover focus-key:focus-border motion-reduce:transition-none"
          >
            <span class="flex h-14 w-full items-center gap-2.5 px-3">
              <Avatar
                aria-hidden="true"
                class={agent() ? tint() : undefined}
                kind={agent() ? "agent" : "person"}
                name={member().label}
                seed={member().id}
                src={member().src}
                working={member().status === "working"}
              />
              <span class="grid min-w-0 flex-1">
                <span class="truncate text-ui font-medium text-foreground">{member().label}</span>
                <Show when={subtitle()}>
                  <span class="flex min-w-0 items-center gap-1 text-ui-xs text-muted-foreground">
                    <Show when={agent() && member().modelIcon}>
                      {(icon) => <BrandIcon icon={icon()} size={12} />}
                    </Show>
                    <span class="truncate">{subtitle()}</span>
                  </span>
                </Show>
              </span>
              <Show when={requests().length}>
                <Badge variant="warning-soft" size="sm" count={requests().length} />
              </Show>
            </span>
            <Show when={agent()}>
              <span class="flex h-8 w-full items-center justify-between gap-2 border-t border-border-subtle px-3">
                <ToolStack tools={member().tools ?? []} />
                <Show when={member().status}>
                  {(status) => <AgentStatus class="ms-auto" status={status()} />}
                </Show>
              </span>
            </Show>
          </PopoverTrigger>
          <PopoverContent class="w-72">
            <PopoverHeader>
              <PopoverTitle>{member().label}</PopoverTitle>
              <Show when={member().detail ?? subtitle()}>
                {(text) => <PopoverDescription>{text()}</PopoverDescription>}
              </Show>
            </PopoverHeader>
            <Show when={agent() && member().status === "waiting"}>
              <Request member={member()} />
            </Show>
            <For each={requests()}>{(m) => <Request member={m} named />}</For>
            <Show when={member().tools?.length}>
              <ul aria-label={labels().tools} class="flex flex-wrap gap-x-3 gap-y-1.5 text-ui-sm">
                <For each={member().tools}>
                  {(tool) => (
                    <li class="flex min-w-0 items-center gap-1.5">
                      <ToolMark tool={tool} />
                      <span class="truncate">{tool.name}</span>
                    </li>
                  )}
                </For>
              </ul>
            </Show>
            <Show when={team().length}>
              <div class="grid gap-1.5">
                <span class="text-ui-xs text-muted-foreground">{labels().team}</span>
                <ul aria-label={labels().team} class="grid gap-1.5 text-ui-sm">
                  <For each={team()}>
                    {(m) => (
                      <li class="flex min-w-0 items-center justify-between gap-2">
                        <span class="truncate">{m.label}</span>
                        <Show
                          when={isAgent(m) && m.status}
                          fallback={
                            <span class="truncate text-ui-xs text-muted-foreground">{m.role}</span>
                          }
                        >
                          {(status) => <AgentStatus status={status()} />}
                        </Show>
                      </li>
                    )}
                  </For>
                </ul>
              </div>
            </Show>
            <Show when={boss()}>
              {(b) => (
                <span class="text-ui-xs text-muted-foreground">{labels().reportsTo(b().label)}</span>
              )}
            </Show>
          </PopoverContent>
        </Popover>
      </li>
    );
  }

  return (
    <section
      data-slot="agent-org-chart"
      data-layout={asList() ? "list" : "chart"}
      aria-label={props.title}
      class={cn("grid w-full min-w-0 gap-5 text-ui text-foreground", props.class)}
    >
      <header class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <h3 class="text-ui-lg font-semibold">{props.title}</h3>
        <div class="flex items-center gap-2.5">
          <Show when={waiting().length}>
            <button
              type="button"
              class="cursor-pointer rounded-control-sm outline-none focus-key:focus-border"
              onClick={showNext}
            >
              <Badge variant="warning-soft">{labels().waiting(waiting().length)}</Badge>
            </button>
          </Show>
          <span class="text-ui-sm text-muted-foreground tabular-nums">{summary()}</span>
        </div>
      </header>
      {/* Until the width is known, a chart too wide for its place must not push the page. */}
      <div ref={box} class={cn("min-w-0", room() === Infinity && "overflow-x-clip")}>
        <div
          class="relative mx-auto"
          style={{
            width: asList() ? "100%" : `${chart().width}px`,
            height: `${chart().height}px`,
          }}
        >
          <svg
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 size-full overflow-visible rtl:-scale-x-100"
            fill="none"
            stroke-linecap="round"
          >
            <For each={chart().links}>
              {(link) => <path d={link.path} stroke="var(--border)" stroke-width="1.5" />}
            </For>
            <For each={chart().links.filter((l) => asking().has(l.from))}>
              {(link) => (
                <>
                  <path
                    data-slot="agent-org-chart-escalation"
                    d={link.path}
                    stroke="var(--warning)"
                    stroke-opacity="0.45"
                    stroke-width="1.5"
                  />
                  <path
                    d={link.path}
                    pathLength="100"
                    stroke="var(--warning)"
                    stroke-width="2"
                    stroke-dasharray="16 84"
                    class="[animation:ash-glow-orbit_2.4s_linear_infinite] motion-reduce:hidden"
                  />
                </>
              )}
            </For>
            <For each={chart().links.filter((l) => traced().has(l.from))}>
              {(link) => (
                <path
                  data-slot="agent-org-chart-trace"
                  d={link.path}
                  stroke={asking().has(link.from) ? "var(--warning)" : "var(--muted-foreground)"}
                  stroke-width="1.5"
                />
              )}
            </For>
          </svg>
          <ul class="contents">
            <For each={chart().order}>{(id) => <Member id={id} />}</For>
          </ul>
        </div>
      </div>
    </section>
  );
}
