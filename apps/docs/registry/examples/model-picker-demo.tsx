import { createSignal } from "solid-js";
import { ModelPicker } from "@ashlar-ui/ui/components/model-picker";
import type { ModelPickerProps } from "@ashlar-ui/ui/components/model-picker";

const MODELS: ModelPickerProps["models"] = [
  {
    id: "flash-25",
    name: "Flash 2.5",
    provider: "Draftree Cloud",
    tag: "Fast",
    contextWindow: "200k ctx",
    speed: 96,
    quality: 74,
    cost: 18,
    ttftMs: 240,
    inputPrice: 0.25,
    outputPrice: 1.0,
    supportsThinking: false,
  },
  {
    id: "sonnet-45",
    name: "Sonnet 4.5",
    provider: "Draftree Cloud",
    tag: "Balanced",
    contextWindow: "200k ctx",
    speed: 78,
    quality: 89,
    cost: 52,
    ttftMs: 520,
    inputPrice: 3.0,
    outputPrice: 15.0,
    supportsThinking: true,
  },
  {
    id: "opus-41",
    name: "Opus 4.1",
    provider: "Draftree Cloud",
    tag: "Flagship",
    contextWindow: "200k ctx",
    speed: 48,
    quality: 98,
    cost: 88,
    ttftMs: 1180,
    inputPrice: 15.0,
    outputPrice: 75.0,
    supportsThinking: true,
  },
  {
    id: "mini-4",
    name: "Mini 4",
    provider: "Draftree Edge",
    tag: "Budget",
    contextWindow: "128k ctx",
    speed: 92,
    quality: 68,
    cost: 12,
    ttftMs: 190,
    inputPrice: 0.15,
    outputPrice: 0.6,
    supportsThinking: false,
  },
];

const EFFORT_OPTIONS: ModelPickerProps["effortOptions"] = [
  { id: "low", label: "Low", budgetLabel: "4k tokens", ttftDeltaMs: 450, costDelta: 8 },
  { id: "medium", label: "Medium", budgetLabel: "16k tokens", ttftDeltaMs: 1250, costDelta: 18 },
  { id: "high", label: "High", budgetLabel: "32k tokens", ttftDeltaMs: 2600, costDelta: 28 },
];

const LABELS: ModelPickerProps["labels"] = {
  title: "Model menu",
  listLabel: "Available AI models",
  speedLabel: "Speed",
  qualityLabel: "Quality",
  costLabel: "Cost",
  ttftLabel: "First token",
  priceLabel: "In / out price",
  priceUnit: "/ 1M",
  currencySymbol: "$",
  msUnit: "ms",
  sUnit: "s",
  previewTag: "Preview",
  selectedTag: "Active",
  thinkingLabel: "Extended thinking",
  thinkingHint: "Allocate reasoning tokens before answering",
  thinkingUnsupported: "Not available for the selected model",
  effortLabel: "Reasoning effort",
};

export default function ModelPickerDemo() {
  const [selectedId, setSelectedId] = createSignal("sonnet-45");
  const [thinkingEnabled, setThinkingEnabled] = createSignal(false);
  const [thinkingEffort, setThinkingEffort] = createSignal("medium");

  return (
    <ModelPicker
      models={MODELS}
      selectedId={selectedId()}
      thinkingEnabled={thinkingEnabled()}
      thinkingEffort={thinkingEffort()}
      effortOptions={EFFORT_OPTIONS}
      onSelect={setSelectedId}
      onThinkingChange={setThinkingEnabled}
      onEffortChange={setThinkingEffort}
      labels={LABELS}
    />
  );
}
