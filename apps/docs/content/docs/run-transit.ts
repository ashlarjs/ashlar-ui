import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Track a transfer from origin to destination and inspect its stops."],
  usage: {
    imports: 'import { RunTransit } from "@/components/ui/run-transit"',
    code: "<RunTransit title={title} from={from} to={to} fraction={fraction} remaining={remaining} stops={stops} />",
  },
  examples: [],
  api: [
    {
      name: "RunTransit",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "from",
          type: "string",
          required: true,
        },
        {
          name: "to",
          type: "string",
          required: true,
        },
        {
          name: "fraction",
          type: "number",
          required: true,
        },
        {
          name: "remaining",
          type: "string",
          required: true,
        },
        {
          name: "stops",
          type: "readonly string[]",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
