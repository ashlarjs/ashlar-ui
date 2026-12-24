import { Button } from "@ashlar-ui/ui/components/button";
import { createSignal, onCleanup } from "solid-js";
import { ComputerUse } from "@ashlar-ui/ui/components/computer-use";

type Field = {
  id: string;
  label: string;
  value: string;
  kind: "text" | "select" | "button";
  options?: readonly string[];
  span?: 1 | 2;
};

type PlanStep = {
  id: string;
  label: string;
  detail: string;
  fieldId: string;
  target: string;
  x: number;
  y: number;
};

const INITIAL_FIELDS: Field[] = [
  { id: "vendor", label: "Merchant", value: "", kind: "text" },
  {
    id: "category",
    label: "Category",
    value: "Travel",
    kind: "select",
    options: ["Travel", "Meals", "Software"],
  },
  { id: "amount", label: "Amount (USD)", value: "", kind: "text" },
  { id: "project", label: "Cost center", value: "", kind: "text" },
  { id: "submit", label: "Submit expense claim", value: "", kind: "button", span: 2 },
];

const PLAN: PlanStep[] = [
  {
    id: "s1",
    label: "Entering merchant name from receipt",
    detail: "Field: Merchant",
    fieldId: "vendor",
    target: "Pacific Rail Co.",
    x: 24,
    y: 31,
  },
  {
    id: "s2",
    label: "Selecting expense category",
    detail: "Field: Category",
    fieldId: "category",
    target: "Travel",
    x: 74,
    y: 31,
  },
  {
    id: "s3",
    label: "Filling verified receipt total",
    detail: "Field: Amount (USD)",
    fieldId: "amount",
    target: "148.50",
    x: 24,
    y: 58,
  },
  {
    id: "s4",
    label: "Assigning Q4 studio cost center",
    detail: "Field: Cost center",
    fieldId: "project",
    target: "STUDIO-402",
    x: 74,
    y: 58,
  },
  {
    id: "s5",
    label: "Submitting verified expense claim",
    detail: "Action: Submit",
    fieldId: "submit",
    target: "",
    x: 50,
    y: 84,
  },
];

const LABELS = {
  agentBadge: "Agent",
  userBadge: "You have control",
  takeOver: "Take over",
  handBack: "Hand back",
  pause: "Pause",
  resume: "Resume",
  stepsToggle: "Steps",
  statusRunning: "Working",
  statusPaused: "Paused",
  statusHandover: "Manual control",
  statusDone: "Completed",
  statusError: "Needs review",
  browserRegion: "Embedded browser session",
};

export default function ComputerUseDemo() {
  const [fields, setFields] = createSignal<Field[]>(INITIAL_FIELDS.map((f) => ({ ...f })));
  const [control, setControl] = createSignal<"agent" | "user">("agent");
  const [status, setStatus] = createSignal<"running" | "paused" | "handover" | "done" | "error">(
    "running",
  );
  const [stepIdx, setStepIdx] = createSignal(0);
  const [cursor, setCursor] = createSignal<{ x: number; y: number; clicking?: boolean }>({
    x: 24,
    y: 31,
  });
  const [submittedNote, setSubmittedNote] = createSignal("");

  const tick = () => {
    if (control() !== "agent" || status() !== "running") return;
    const idx = stepIdx();
    const current = PLAN[idx];
    if (!current) {
      setStatus("done");
      return;
    }
    setCursor({ x: current.x, y: current.y, clicking: false });
    const field = fields().find((f) => f.id === current.fieldId);
    if (!field) return;

    if (field.kind === "text" && field.value.length < current.target.length) {
      const nextVal = current.target.slice(0, field.value.length + 2);
      setFields((list) => list.map((f) => (f.id === field.id ? { ...f, value: nextVal } : f)));
      return;
    }
    if (field.kind === "select" && field.value !== current.target) {
      setFields((list) =>
        list.map((f) => (f.id === field.id ? { ...f, value: current.target } : f)),
      );
    }
    setCursor({ x: current.x, y: current.y, clicking: true });
    if (field.kind === "button") {
      setSubmittedNote("Submitted by agent.");
      setStepIdx(PLAN.length);
      setStatus("done");
      return;
    }
    setStepIdx(idx + 1);
  };

  const timer = setInterval(tick, 420);
  onCleanup(() => clearInterval(timer));

  const steps = () =>
    PLAN.map((p, i) => ({
      id: p.id,
      label: p.label,
      detail: p.detail,
      state: (i < stepIdx() ? "done" : i === stepIdx() ? "active" : "pending") as
        | "done"
        | "active"
        | "pending",
    }));

  const restart = () => {
    setFields(INITIAL_FIELDS.map((f) => ({ ...f })));
    setStepIdx(0);
    setControl("agent");
    setStatus("running");
    setCursor({ x: 24, y: 31 });
    setSubmittedNote("");
  };

  return (
    <div class="space-y-2">
      <ComputerUse
        url="https://finance.example.com/expenses/new"
        pageTitle="New Expense Claim"
        status={status()}
        control={control()}
        fields={fields()}
        activeFieldId={PLAN[stepIdx()]?.fieldId}
        cursor={cursor()}
        steps={steps()}
        labels={LABELS}
        onTakeOver={() => {
          setControl("user");
          setStatus("handover");
        }}
        onHandBack={() => {
          setControl("agent");
          setStatus(stepIdx() >= PLAN.length ? "done" : "running");
        }}
        onTogglePause={() => setStatus((s) => (s === "running" ? "paused" : "running"))}
        onFieldChange={(id, value) =>
          setFields((list) => list.map((f) => (f.id === id ? { ...f, value } : f)))
        }
        onFieldAction={() => {
          setSubmittedNote("Submitted manually after takeover.");
          setStepIdx(PLAN.length);
          setStatus("done");
        }}
      />
      <div class="flex items-center justify-between text-ui-sm text-muted-foreground">
        <span>{submittedNote()}</span>
        <Button size="sm" variant="outline" type="button" onClick={restart}>
          Replay run
        </Button>
      </div>
    </div>
  );
}
