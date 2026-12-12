import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["The field where a reader writes to an assistant, at the bottom of a conversation."],
  whenNotToUse: ["A general multi-line field in a form: use `Textarea`.", "A one-line search: use `Input`."],
  accessibility: [
    "The field has a visually hidden label (\"Message\" by default).",
    "Enter sends, Shift+Enter starts a new line; Enter that confirms an IME candidate doesn't send.",
    "Send is disabled while the field is empty. While busy it becomes a labelled stop button when you pass `onStop`.",
    "The light is decorative; say what's happening in the footer or with a `ThinkingLoader`.",
  ],
  usage: {
    imports: `import { ChatComposer } from "@/components/ui/chat-composer"`,
    code: `<ChatComposer onSubmit={send} busy={streaming()} onStop={stop} />`,
  },
  examples: [
    {
      id: "conversation",
      title: "Conversation",
      description: "ChatHistory, ChatMessage and ChatComposer together, with share and a menu in the header.",
    },
  ],
  api: [
    {
      name: "ChatComposer",
      extends: "div",
      props: [
        { name: "onSubmit", type: "(text: string) => void", required: true, description: "Called with the trimmed text. Not while busy or empty." },
        { name: "busy", type: "boolean", description: "The agent is answering: the light runs and send becomes stop." },
        { name: "onStop", type: "() => void", description: "Shows the stop button while busy." },
        { name: "value", type: "string", description: "Controlled text. Uncontrolled, the field clears after a send." },
        { name: "defaultValue", type: "string" },
        { name: "onValueChange", type: "(value: string) => void" },
        { name: "placeholder", type: "string", default: '"Ask anything"' },
        { name: "disabled", type: "boolean" },
        { name: "start", type: "JSX.Element", description: "Controls before the field, e.g. attach." },
        { name: "end", type: "JSX.Element", description: "Controls between the field and send." },
        { name: "footer", type: "JSX.Element", description: "A line under the pill." },
        { name: "labels", type: "ChatComposerLabels", description: "message, send, stop." },
      ],
      dataAttributes: [{ name: "data-busy", description: "Present while busy." }],
    },
    {
      name: "ChatComposerAction",
      extends: "button",
      props: [{ name: "label", type: "string", required: true }],
    },
  ],
} satisfies ComponentDoc;
