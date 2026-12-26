import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Show which person answers for each agent, and where a waiting request goes.",
    "Let an owner approve or decline from the chart.",
  ],
  whenNotToUse: [
    "The steps of one run and what depends on what: use `AgentGraph`.",
    "A long list of tasks to work through: use `AgentQueue`.",
  ],
  usage: {
    imports: 'import { AgentOrgChart } from "@/components/ui/agent-org-chart"',
    code: `<AgentOrgChart
  title="Shop operations"
  members={[
    { id: "theo", label: "Theo Okafor", role: "Customer care" },
    {
      id: "refunds",
      owner: "theo",
      label: "Refunds",
      model: "Claude Sonnet 5.6",
      status: "waiting",
      request: "Refund €240 for order 1182?",
    },
  ]}
  onApprove={approve}
  onDecline={decline}
/>`,
  },
  examples: [
    {
      id: "narrow",
      title: "Narrow space",
      description: "Without room for the full row, the chart becomes an indented list.",
    },
  ],
  api: [
    {
      name: "AgentOrgChart",
      props: [
        { name: "title", type: "string", required: true },
        { name: "members", type: "readonly OrgMember[]", required: true },
        {
          name: "onApprove",
          type: "(id: string) => void",
          description: "Shows Approve on a waiting agent's request.",
        },
        {
          name: "onDecline",
          type: "(id: string) => void",
          description: "Shows Decline on a waiting agent's request.",
        },
        {
          name: "labels",
          type: 'Partial<UiMessages["agentOrgChart"]>',
          description: "Overrides the built-in words.",
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "OrgMember",
      props: [
        { name: "id", type: "string", required: true },
        { name: "label", type: "string", required: true, description: "The name on the card." },
        {
          name: "owner",
          type: "string",
          description:
            "Id of the person or agent it reports to. An unknown id or a loop puts the member at the top.",
        },
        {
          name: "role",
          type: "string",
          description: "Job title. An agent shows its model instead, when it has one.",
        },
        {
          name: "kind",
          type: '"person" | "agent"',
          description: "Default: `agent` with a model, tools or a status, else `person`.",
        },
        { name: "detail", type: "string", description: "Shown when the card is opened." },
        { name: "src", type: "string", description: "A person's picture. Initials without it." },
        { name: "model", type: "string" },
        {
          name: "modelIcon",
          type: "BrandIconSource",
          description: "The model maker's mark: an SVG component, or a light and dark pair.",
        },
        { name: "tools", type: "readonly AgentTool[]", description: "`{ name, icon? }` for each." },
        { name: "status", type: '"working" | "waiting" | "failed" | "done" | "idle"' },
        { name: "request", type: "string", description: "What a waiting agent asks its owner." },
      ],
    },
  ],
  accessibility: [
    "Each card is a button that reads its name, role or model, status and who it reports to.",
    "Enter or Space opens a card and Escape closes it; focus returns to the card.",
    "Colour never stands alone: each status is a word, and the lines are hidden from screen readers.",
    "Under reduced motion the light on a waiting line is gone; the line keeps its colour.",
  ],
} satisfies ComponentDoc;
