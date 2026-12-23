import { createSignal } from "solid-js";
import {
  PetriNet,
  type PetriPlace,
  type PetriTransition,
} from "@ashlar-ui/ui/components/petri-net";

const INITIAL_PLACES: readonly PetriPlace[] = [
  { id: "p_spec_a", label: "API spec", tokens: 1, x: 56, y: 62 },
  { id: "p_spec_b", label: "UI spec", tokens: 1, x: 56, y: 198 },
  { id: "p_api_done", label: "API ready", tokens: 0, x: 296, y: 62 },
  { id: "p_ui_done", label: "UI ready", tokens: 0, x: 296, y: 198 },
  { id: "p_review", label: "Release build", tokens: 0, x: 524, y: 130 },
  { id: "p_done", label: "Deployed", tokens: 0, x: 736, y: 130 },
];

const TRANSITIONS: readonly PetriTransition[] = [
  {
    id: "t_api",
    label: "API agent",
    kind: "agent",
    x: 176,
    y: 62,
    inputs: [{ placeId: "p_spec_a" }],
    outputs: [{ placeId: "p_api_done" }],
  },
  {
    id: "t_ui",
    label: "UI agent",
    kind: "agent",
    x: 176,
    y: 198,
    inputs: [{ placeId: "p_spec_b" }],
    outputs: [{ placeId: "p_ui_done" }],
  },
  {
    id: "t_join",
    label: "Verify merge",
    kind: "agent",
    x: 416,
    y: 130,
    inputs: [{ placeId: "p_api_done" }, { placeId: "p_ui_done" }],
    outputs: [{ placeId: "p_review" }],
  },
  {
    id: "t_approve",
    label: "Sign off",
    kind: "human",
    x: 632,
    y: 130,
    inputs: [{ placeId: "p_review" }],
    outputs: [{ placeId: "p_done" }],
  },
];

function applyFire(places: readonly PetriPlace[], t: PetriTransition): readonly PetriPlace[] {
  const map = new Map(places.map((p) => [p.id, p.tokens]));
  const canFire = t.inputs.every((i) => (map.get(i.placeId) ?? 0) >= (i.weight ?? 1));
  if (!canFire) return places;
  for (const i of t.inputs) map.set(i.placeId, (map.get(i.placeId) ?? 0) - (i.weight ?? 1));
  for (const o of t.outputs) map.set(o.placeId, (map.get(o.placeId) ?? 0) + (o.weight ?? 1));
  return places.map((p) => ({ ...p, tokens: map.get(p.id) ?? 0 }));
}

export default function PetriNetDemo() {
  const [places, setPlaces] = createSignal<readonly PetriPlace[]>(INITIAL_PLACES);
  const [selectedId, setSelectedId] = createSignal<string | null>("t_join");

  const fire = (transitionId: string) => {
    const t = TRANSITIONS.find((item) => item.id === transitionId);
    if (!t) return;
    setPlaces((prev) => applyFire(prev, t));
  };

  const stepAgents = () => {
    setPlaces((prev) => {
      const ready = TRANSITIONS.filter(
        (t) =>
          t.kind === "agent" &&
          t.inputs.every(
            (i) => (prev.find((p) => p.id === i.placeId)?.tokens ?? 0) >= (i.weight ?? 1),
          ),
      );
      return ready.reduce((acc, t) => applyFire(acc, t), prev);
    });
  };

  const reset = () => {
    setPlaces(INITIAL_PLACES);
    setSelectedId("t_join");
  };

  return (
    <div class="w-full min-w-0 max-w-4xl mx-auto p-4">
      <PetriNet
        places={places()}
        transitions={TRANSITIONS}
        selectedTransitionId={selectedId()}
        labels={{
          title: "Parallel agent Petri net",
          netAriaLabel: "Petri net of parallel agent steps and human approval gate",
          agentBadge: "Agent",
          humanBadge: "Person",
          readyStatus: "Ready to fire",
          waitingApproval: "Waiting for approval",
          blockedStatus: "Waiting on inputs",
          fireAction: "Fire step",
          approveAction: "Approve",
          stepAgents: "Step agents",
          resetAction: "Reset",
          inputsHeading: "Required inputs",
          tokensUnit: "ready",
          selectHint:
            "Click an agent step to fire it when all inputs are ready; human gates wait for approval.",
        }}
        onFire={fire}
        onSelectTransition={setSelectedId}
        onStepAgents={stepAgents}
        onReset={reset}
      />
    </div>
  );
}
