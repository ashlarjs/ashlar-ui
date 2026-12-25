import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect a request and the resources used by the current worker."],
  usage: {
    imports: 'import { AgentWorkbench } from "@/components/ui/agent-workbench"',
    code: "<AgentWorkbench title={title} request={request} worker={worker} tools={tools} files={files} />",
  },
  examples: [],
  api: [
    {
      name: "AgentWorkbench",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "request",
          type: "DiagramNode",
          required: true,
        },
        {
          name: "worker",
          type: "DiagramNode",
          required: true,
        },
        {
          name: "tools",
          type: "readonly DiagramNode[]",
          required: true,
        },
        {
          name: "files",
          type: "readonly DiagramNode[]",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
  accessibility: ["Tab to a node and press Enter or Space to inspect its connections."],
} satisfies ComponentDoc;
