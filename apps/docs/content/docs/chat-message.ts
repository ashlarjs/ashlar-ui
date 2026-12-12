import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["One turn of a conversation with an assistant: the reader's question or the streamed reply."],
  whenNotToUse: [
    "Steps an agent took, rather than what it said: use `AgentLog`.",
    "Comments or activity between people: use `Timeline`.",
  ],
  accessibility: [
    "Put the messages in a container with `role=\"log\"` so new replies are announced.",
    "Copy and read-aloud stay in the page while hidden, so Tab reaches them; they show on focus. While a reply streams they're inert.",
    "Each action is an icon button with a label that changes with its state (Copy message, then Copied).",
    "Under reduced motion new lines appear without the blur.",
  ],
  usage: {
    imports: `import { ChatMessage } from "@/components/ui/chat-message"`,
    code: `<ChatMessage from="user" text={question} />
<ChatMessage from="assistant" text={reply()} streaming={!done()} at={sentAt} />`,
  },
  examples: [],
  notes: [
    {
      title: "Streaming",
      body: "Lines animate only while `streaming` is true, so a transcript loaded from history appears at once. If you replace the streaming message object on every token, render the list with `<For keyed={false}>` so the message isn't remounted and its lines don't replay.",
    },
  ],
  api: [
    {
      name: "ChatMessage",
      extends: "div",
      props: [
        { name: "from", type: '"user" | "assistant"', required: true },
        { name: "text", type: "string", required: true, description: "Plain text; each line becomes a paragraph." },
        { name: "streaming", type: "boolean", description: "New lines animate in and the actions stay hidden." },
        { name: "at", type: "Date | number", description: "When it was sent, shown as a relative time after the actions." },
        { name: "actions", type: "JSX.Element | false", description: "Replaces copy and read-aloud; `false` removes the row." },
        { name: "labels", type: "ChatMessageLabels", description: "copy, copied, readAloud, stopReading." },
      ],
    },
    {
      name: "ChatMessageAction",
      extends: "button",
      props: [{ name: "label", type: "string", required: true, description: "The accessible name and tooltip." }],
    },
  ],
} satisfies ComponentDoc;
