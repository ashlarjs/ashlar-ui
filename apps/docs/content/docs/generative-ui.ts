import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "An AI assistant needs to stream structured, interactive AshlarUI views (dashboards, tables, charts, forms) instead of walls of markdown",
    "You want token-efficient OpenUI Lang streaming with strict schema whitelisting so the model can only render registered components",
    "Generated controls (buttons, forms) need to send typed actions back to your app without running arbitrary generated code",
  ],
  whenNotToUse: [
    "Static, fixed screens known at build time: compose AshlarUI components directly in TSX",
    "Plain conversational text with no interactive controls or data views: use ChatMessage",
  ],
  accessibility: [
    "Only registered catalog components can mount — raw HTML and scripts are never evaluated",
    "Pending forward references announce themselves with role=\"status\" while streaming and respect prefers-reduced-motion",
    "Every rendered AshlarUI component keeps its own keyboard navigation, focus states, and ARIA roles",
  ],
  usage: {
    imports: `import { GenUIRenderer, ashlarLibrary } from "@ashlar-ui/genui";`,
    code: `// 1. Send ashlarLibrary.prompt() as your LLM system prompt
// 2. Stream the model's OpenUI Lang output straight into GenUIRenderer:
<GenUIRenderer
  library={ashlarLibrary}
  response={streamedText()}
  isStreaming={streaming()}
  onAction={(action) => handleAgentAction(action)}
/>`,
  },
  examples: [
    {
      id: "chat",
      title: "Live Generative UI Chat",
      description:
        "Compose `GenUIChat` with `ashlarLibrary.prompt({ mixedMode: true })` so assistants stream prose alongside interactive charts, KPIs, and forms — and button clicks or form submissions round-trip cleanly via `onAction`.",
    },
    {
      id: "custom-catalog",
      title: "Extend the catalog with custom components",
      description:
        "Use `defineComponent` and `ashlarLibrary.extend()` to register domain-specific components with typed schemas and `.ref` slots, then call `library.prompt()` to generate the LLM system prompt.",
    },
  ],
  api: [
    {
      name: "GenUIRenderer",
      extends: "div",
      props: [
        {
          name: "library",
          type: "GenUILibrary",
          required: true,
          description: "Catalog created with `createLibrary` (or the built-in `ashlarLibrary`).",
        },
        {
          name: "response",
          type: "string",
          required: true,
          description: "Streaming or complete OpenUI Lang (or JSON tree) string from your LLM.",
        },
        {
          name: "isStreaming",
          type: "boolean",
          default: "false",
          description: "Shows subtle placeholders for forward references that have not streamed in yet.",
        },
        {
          name: "onAction",
          type: "(action: GenUIAction) => void",
          description: "Receives typed actions from generated buttons and forms (`type`, `label`, `payload`, `formValues`).",
        },
        {
          name: "onParse",
          type: "(result: ParseResult) => void",
          description: "Optional hook invoked on every parse with format, unresolved symbols, and diagnostics.",
        },
        {
          name: "empty",
          type: "JSX.Element",
          description: "Fallback shown when `response` has no root element and is not streaming.",
        },
      ],
    },
    {
      name: "GenUIChat / GenUIMessage",
      props: [
        {
          name: "messages",
          type: "readonly GenUIChatMessage[]",
          required: true,
          description: "Ordered conversation turns (`{ id, role, content, streaming? }`).",
        },
        {
          name: "onSend",
          type: "(text: string) => void",
          required: true,
          description: "Invoked when the reader submits a prompt or clicks a starter suggestion.",
        },
        {
          name: "onAction",
          type: "(action: GenUIAction, messageId: string) => void",
          description: "Receives typed actions from any generated control inside an assistant turn.",
        },
        {
          name: "busy",
          type: "boolean",
          default: "false",
          description: "Activates the composer's GlowBorder and swaps send for stop while streaming.",
        },
        {
          name: "suggestions",
          type: "readonly string[]",
          description: "Starter prompt pills shown before the first message.",
        },
      ],
    },
    {
      name: "useGenUIStream",
      description: "Reactive Solid 2 hook for OpenAI SSE, Anthropic SSE, Vercel AI SDK, and plain-text streams.",
      props: [
        {
          name: "protocol",
          type: `"auto" | "text" | "sse" | "ai-sdk"`,
          default: `"auto"`,
          description: "Stream wire protocol. `auto` detects OpenAI/Anthropic SSE, Vercel AI SDK, and plain text.",
        },
        {
          name: "onFinish",
          type: "(text: string) => void",
          description: "Called with the complete accumulated response when the stream ends.",
        },
        {
          name: "onError",
          type: "(error: Error) => void",
          description: "Called if fetching or reading the stream fails (aborts are silent).",
        },
      ],
    },
    {
      name: "defineComponent / createLibrary",
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description: "Identifier the LLM calls in OpenUI Lang (e.g. `Metric`, `BarChart`).",
        },
        {
          name: "description",
          type: "string",
          required: true,
          description: "Concise guidance included in `library.prompt()`.",
        },
        {
          name: "props",
          type: "AnySchema",
          required: true,
          description: "Built-in `s.object(...)` schema, or any Zod / Standard Schema v1 validator.",
        },
        {
          name: "component",
          type: "(ctx: ComponentRenderContext) => JSX.Element",
          required: true,
          description: "Solid 2 renderer receiving validated `props`, `renderNode`, `sendAction`, `formValues`, and `setFormValue`.",
        },
      ],
    },
  ],
  notes: [
    {
      title: "OpenUI Lang + JSON compatibility",
      body: "Follows OpenUI Lang's line-oriented assignment syntax (`root = Stack([header, chart])`) with forward references, positional or named arguments, and automatic markdown code-fence stripping. If a model emits a JSON tree instead, `parseOpenUI` falls back to streaming-safe JSON parsing automatically.",
    },
    {
      title: "Zero-dependency schemas + Zod interop",
      body: "Ships with the lightweight `s.*` builder (`s.object`, `s.string`, `s.number`, `s.enum`, `s.array`, `s.node`, `Component.ref`) and duck-types Zod `safeParse` and Standard Schema v1 validators with no required runtime dependencies.",
    },
  ],
} satisfies ComponentDoc;
