import { createSignal, For } from "solid-js";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";

type Pattern = "rise" | "pop" | "glide" | "sheen" | "twinkle";

const ROWS: { id: Pattern; title: string; body: string; property: string }[] = [
  { id: "rise", title: "Rise", body: "New content fades in from 4px below: messages, rows, cards.", property: "animate-rise" },
  { id: "pop", title: "Pop", body: "Something chosen settles with a small overshoot: a picked day, a star.", property: "animate-pop" },
  { id: "glide", title: "Glide", body: "One highlight moves to the next item instead of jumping: menus, tabs.", property: "SPRING_THUMB" },
  { id: "sheen", title: "Sheen", body: "Loading: a soft light sweeps across grey placeholders.", property: "sheen animate-sheen" },
  { id: "twinkle", title: "Twinkle", body: "Work in progress: cells pulse in a diagonal wave.", property: "animate-twinkle stagger" },
];

/** Replays its child each time `key` changes. */
function Replay(props: { key: number; children: () => any }) {
  return (
    <For each={[props.key]}>{() => props.children()}</For>
  );
}

function Preview(props: { id: Pattern; run: number }) {
  const [tab, setTab] = createSignal("day");
  return (
    <div class="flex h-16 w-44 shrink-0 items-center justify-center rounded-lg bg-muted/40">
      {props.id === "rise" && (
        <Replay key={props.run}>
          {() => (
            <div class="flex flex-col gap-1">
              <For each={[0, 1, 2]}>
                {(i) => <div class="animate-rise stagger h-2 w-24 rounded-full bg-foreground/70" style={{ "--stagger": String(i) }} />}
              </For>
            </div>
          )}
        </Replay>
      )}
      {props.id === "pop" && (
        <Replay key={props.run}>{() => <div class="animate-pop grid size-8 place-items-center rounded-full bg-foreground text-ui-sm text-background">12</div>}</Replay>
      )}
      {props.id === "glide" && (
        <SegmentedControl
          size="sm"
          ariaLabel="Range"
          value={tab()}
          onChange={setTab}
          options={[
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
        />
      )}
      {props.id === "sheen" && (
        <div class="flex flex-col gap-1.5">
          <div class="sheen animate-sheen h-2.5 w-28 rounded-full" />
          <div class="sheen animate-sheen h-2.5 w-20 rounded-full" />
        </div>
      )}
      {props.id === "twinkle" && (
        <div class="grid grid-cols-3 gap-1">
          <For each={[0, 1, 2, 3, 4, 5, 6, 7, 8]}>
            {(i) => <div class="animate-twinkle stagger size-2 rounded-[2px] bg-foreground" style={{ "--stagger": String((i % 3) + Math.floor(i / 3)), "--stagger-step": "150ms" }} />}
          </For>
        </div>
      )}
    </div>
  );
}

export function MotionPatterns() {
  const [runs, setRuns] = createSignal<Record<string, number>>({ rise: 1, pop: 1 });
  const replay = (id: Pattern) => setRuns((r) => ({ ...r, [id]: (r[id] ?? 0) + 1 }));
  return (
    <div class="flex flex-col divide-y divide-border rounded-xl shadow-raised">
      <For each={ROWS}>
        {(row) => (
          <div class="flex items-center gap-4 p-3" onPointerEnter={() => replay(row.id)}>
            <Preview id={row.id} run={runs()[row.id] ?? 1} />
            <div class="min-w-0 flex-1">
              <p class="text-ui font-medium text-foreground">{row.title}</p>
              <p class="text-ui-sm text-muted-foreground">{row.body}</p>
            </div>
            <code class="hidden font-mono text-ui-xs text-muted-foreground sm:block">{row.property}</code>
          </div>
        )}
      </For>
    </div>
  );
}
