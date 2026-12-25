import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Compare variants by metric and mark the version to use."],
  usage: {
    imports: 'import { ExperimentCard } from "@/components/ui/experiment-card"',
    code: "<ExperimentCard title={title} metrics={metrics} variants={variants} onPick={onPick} format={format} />",
  },
  examples: [],
  api: [
    {
      name: "ExperimentCard",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "metrics",
          type: "readonly string[]",
          required: true,
        },
        {
          name: "variants",
          type: "readonly { id: string; label: string; series: number[][] }[]",
          required: true,
        },
        {
          name: "winner",
          type: "string",
        },
        {
          name: "onPick",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "format",
          type: "(value: number, metric: number) => string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
