import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Step through concurrent transitions and inspect token distribution."],
  usage: {
    imports: 'import { PetriNet } from "@/components/ui/petri-net"',
    code: "<PetriNet places={places} transitions={transitions} selectedTransitionId={selectedTransitionId} labels={labels} onFire={onFire} onSelectTransition={onSelectTransition} />",
  },
  examples: [],
  api: [
    {
      name: "PetriNet",
      props: [
        {
          name: "places",
          type: "readonly PetriPlace[]",
          required: true,
        },
        {
          name: "transitions",
          type: "readonly PetriTransition[]",
          required: true,
        },
        {
          name: "selectedTransitionId",
          type: "string | null",
          required: true,
        },
        {
          name: "viewBox",
          type: "string",
        },
        {
          name: "labels",
          type: "PetriNetLabels",
          required: true,
        },
        {
          name: "onFire",
          type: "(transitionId: string) => void",
          required: true,
        },
        {
          name: "onSelectTransition",
          type: "(transitionId: string | null) => void",
          required: true,
        },
        {
          name: "onStepAgents",
          type: "() => void",
        },
        {
          name: "onReset",
          type: "() => void",
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "PetriPlace",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "label",
          type: "string",
          required: true,
        },
        {
          name: "tokens",
          type: "number",
          required: true,
        },
        {
          name: "x",
          type: "number",
          required: true,
        },
        {
          name: "y",
          type: "number",
          required: true,
        },
      ],
    },
    {
      name: "PetriArcRef",
      props: [
        {
          name: "placeId",
          type: "string",
          required: true,
        },
        {
          name: "weight",
          type: "number",
        },
      ],
    },
    {
      name: "PetriTransition",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "label",
          type: "string",
          required: true,
        },
        {
          name: "kind",
          type: '"agent" | "human"',
          required: true,
        },
        {
          name: "actor",
          type: "string",
        },
        {
          name: "x",
          type: "number",
          required: true,
        },
        {
          name: "y",
          type: "number",
          required: true,
        },
        {
          name: "inputs",
          type: "readonly PetriArcRef[]",
          required: true,
        },
        {
          name: "outputs",
          type: "readonly PetriArcRef[]",
          required: true,
        },
      ],
    },
    {
      name: "PetriNetLabels",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "netAriaLabel",
          type: "string",
          required: true,
        },
        {
          name: "agentBadge",
          type: "string",
          required: true,
        },
        {
          name: "humanBadge",
          type: "string",
          required: true,
        },
        {
          name: "readyStatus",
          type: "string",
          required: true,
        },
        {
          name: "waitingApproval",
          type: "string",
          required: true,
        },
        {
          name: "blockedStatus",
          type: "string",
          required: true,
        },
        {
          name: "fireAction",
          type: "string",
          required: true,
        },
        {
          name: "approveAction",
          type: "string",
          required: true,
        },
        {
          name: "stepAgents",
          type: "string",
          required: true,
        },
        {
          name: "resetAction",
          type: "string",
          required: true,
        },
        {
          name: "inputsHeading",
          type: "string",
          required: true,
        },
        {
          name: "tokensUnit",
          type: "string",
          required: true,
        },
        {
          name: "selectHint",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
