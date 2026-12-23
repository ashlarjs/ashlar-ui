import { createSignal } from "solid-js";
import {
  AutonomyDial,
  type AutonomyAction,
  type AutonomyLevel,
  type AutonomyStop,
} from "@ashlar-ui/ui/components/autonomy-dial";

const STOPS: readonly AutonomyStop[] = [
  {
    level: 0,
    label: "Cautious",
    description:
      "Only read-only inspection runs automatically; edits and external calls ask first.",
  },
  {
    level: 1,
    label: "Balanced",
    description:
      "Local edits and test runs proceed on their own; publishing and billing still ask.",
  },
  {
    level: 2,
    label: "Autonomous",
    description: "Routine shipping runs end to end, except actions locked to always ask.",
  },
];

const INITIAL_ACTIONS: readonly AutonomyAction[] = [
  {
    id: "read",
    label: "Search workspace",
    detail: "Read files and git status",
    minLevel: 0,
    locked: false,
  },
  {
    id: "edit",
    label: "Apply code edits",
    detail: "Modify tracked source files",
    minLevel: 1,
    locked: false,
  },
  {
    id: "test",
    label: "Run test suite",
    detail: "Execute local unit checks",
    minLevel: 1,
    locked: false,
  },
  {
    id: "pr",
    label: "Open pull request",
    detail: "Push branch and draft summary",
    minLevel: 2,
    locked: false,
  },
  {
    id: "deploy",
    label: "Deploy to production",
    detail: "Promote build to live users",
    minLevel: 2,
    locked: true,
  },
];

export default function AutonomyDialDemo() {
  const [level, setLevel] = createSignal<AutonomyLevel>(1);
  const [actions, setActions] = createSignal<readonly AutonomyAction[]>(INITIAL_ACTIONS);

  const toggleLock = (actionId: string) => {
    setActions((prev) =>
      prev.map((item) => (item.id === actionId ? { ...item, locked: !item.locked } : item)),
    );
  };

  return (
    <div class="w-full min-w-0 max-w-2xl mx-auto p-4">
      <AutonomyDial
        level={level()}
        stops={STOPS}
        actions={actions()}
        labels={{
          title: "Agent autonomy",
          dialAriaLabel: "Autonomy level",
          runsOnOwn: "Runs on its own",
          asksFirst: "Asks you first",
          alwaysAsksBadge: "Locked: always asks",
          lockAction: "Always ask before running",
          unlockAction: "Allow dial to control",
          emptyActions: "No agent actions configured.",
        }}
        onChangeLevel={setLevel}
        onToggleLock={toggleLock}
      />
    </div>
  );
}
