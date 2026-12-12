import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "The heading of an API reference entry.",
    "Method badges in a sidebar of endpoints.",
  ],
  whenNotToUse: [
    "Plain code: use `CodeBlock`.",
    "A shell command: use `CommandCopy`.",
  ],
  accessibility: [
    "Short method forms (`DEL`) carry the full method as screen reader text.",
    "The copy button is labelled and announces when it copies.",
  ],
  usage: {
    imports: `import { Endpoint, MethodBadge } from "@/components/ui/endpoint"`,
    code: `<Endpoint method="get" server="https://api.example.com/v1" path="/projects/{projectId}" />`,
  },
  examples: [{ id: "methods", title: "Methods" }],
  api: [
    {
      name: "MethodBadge",
      extends: "span",
      props: [
        {
          name: "size",
          type: '"default" | "sm"',
          default: '"default"',
        },
        {
          name: "method",
          type: '"get" | "post" | "put" | "patch" | "delete" | "head" | "options" | "send" | "receive" | "publish" | "subscribe" | "query" | "mutation" | "subscription" | (string & {})',
          description:
            "Case-insensitive. Unknown methods show their name in the neutral colour.",
          required: true,
        },
      ],
    },
    {
      name: "EndpointPath",
      props: [],
    },
    {
      name: "Endpoint",
      extends: "div",
      props: [
        {
          name: "method",
          type: '"get" | "post" | "put" | "patch" | "delete" | "head" | "options" | "send" | "receive" | "publish" | "subscribe" | "query" | "mutation" | "subscription" | (string & {})',
          required: true,
        },
        {
          name: "path",
          type: "string",
          description:
            "The path, or any address or signature. One that doesn't start with `/` is joined to `server` with one.",
          required: true,
        },
        {
          name: "server",
          type: "string",
          description:
            "Base URL shown before the path (hidden when the bar is narrow); the copy button copies both.",
        },
        {
          name: "copyValue",
          type: "string",
          description:
            "What the copy button copies. Defaults to `server` + `path`.",
        },
        {
          name: "deprecated",
          type: "boolean",
          description:
            'Strikes the path through and adds a "Deprecated" badge.',
        },
        {
          name: "copyable",
          type: "boolean",
          default: "true",
          description: "Show the copy button.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
