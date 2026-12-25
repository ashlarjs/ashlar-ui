import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Compare model capabilities and configure reasoning preferences."],
  usage: {
    imports: 'import { ModelPicker } from "@/components/ui/model-picker"',
    code: "<ModelPicker models={models} selectedId={selectedId} thinkingEnabled={thinkingEnabled} thinkingEffort={thinkingEffort} effortOptions={effortOptions} onSelect={onSelect} onThinkingChange={onThinkingChange} onEffortChange={onEffortChange} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "ModelPicker",
      props: [
        {
          name: "models",
          type: "readonly { id: string; name: string; provider: string; tag?: string; contextWindow: string; speed: number; quality: number; cost: number; ttftMs: number; inputPrice: number; outputPrice: number; supportsThinking: boolean; }[]",
          required: true,
        },
        {
          name: "selectedId",
          type: "string",
          required: true,
        },
        {
          name: "thinkingEnabled",
          type: "boolean",
          required: true,
        },
        {
          name: "thinkingEffort",
          type: "string",
          required: true,
        },
        {
          name: "effortOptions",
          type: "readonly { id: string; label: string; budgetLabel: string; ttftDeltaMs: number; costDelta: number; }[]",
          required: true,
        },
        {
          name: "onSelect",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "onThinkingChange",
          type: "(enabled: boolean) => void",
          required: true,
        },
        {
          name: "onEffortChange",
          type: "(effortId: string) => void",
          required: true,
        },
        {
          name: "labels",
          type: "{ title: string; listLabel: string; speedLabel: string; qualityLabel: string; costLabel: string; ttftLabel: string; priceLabel: string; priceUnit: string; currencySymbol: string; msUnit: string; sUnit: string; previewTag: string; selectedTag: string; thinkingLabel: string; thinkingHint: string; thinkingUnsupported: string; effortLabel: string; }",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
