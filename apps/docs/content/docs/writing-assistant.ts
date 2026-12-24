import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Compose with suggested instructions, a live response and voice input."],
  usage: {
    imports: 'import { WritingAssistant } from "@/components/ui/writing-assistant"',
    code: "<WritingAssistant messages={messages} suggestions={suggestions} draft={draft} streaming={streaming} dictating={dictating} dictationLevels={dictationLevels} onDraftChange={onDraftChange} onSend={onSend} onStopStreaming={onStopStreaming} onSelectSuggestion={onSelectSuggestion} onToggleDictation={onToggleDictation} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "WritingAssistant",
      props: [
        {
          name: "messages",
          type: 'readonly { id: string; role: "user" | "assistant"; content: string; streaming?: boolean; }[]',
          required: true,
        },
        {
          name: "suggestions",
          type: "readonly { id: string; label: string; prompt: string }[]",
          required: true,
        },
        {
          name: "draft",
          type: "string",
          required: true,
        },
        {
          name: "streaming",
          type: "boolean",
          required: true,
        },
        {
          name: "dictating",
          type: "boolean",
          required: true,
        },
        {
          name: "dictationLevels",
          type: "readonly number[]",
          required: true,
        },
        {
          name: "dictationPreview",
          type: "string",
        },
        {
          name: "onDraftChange",
          type: "(value: string) => void",
          required: true,
        },
        {
          name: "onSend",
          type: "(text: string) => void",
          required: true,
        },
        {
          name: "onStopStreaming",
          type: "() => void",
          required: true,
        },
        {
          name: "onSelectSuggestion",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "onToggleDictation",
          type: "() => void",
          required: true,
        },
        {
          name: "onApplyReply",
          type: "(id: string) => void",
        },
        {
          name: "onClear",
          type: "() => void",
        },
        {
          name: "labels",
          type: "{ title: string; subtitle: string; placeholder: string; send: string; stop: string; dictateStart: string; dictateStop: string; dictatingStatus: string; streamingStatus: string; readyStatus: string; suggestionsLabel: string; applyReply: string; clear: string; emptyPrompt: string; logAria: string; }",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
