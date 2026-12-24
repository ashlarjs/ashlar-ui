import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Compare measured usage with a supplied forecast and confidence interval."],
  usage: {
    imports: 'import { TokenForecast } from "@/components/ui/token-forecast"',
    code: "<TokenForecast title={title} data={data} format={format} observed={observed} forecastLabel={forecastLabel} />",
  },
  examples: [],
  api: [
    {
      name: "TokenForecast",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "data",
          type: "readonly Point[]",
          required: true,
        },
        {
          name: "format",
          type: "(n: number) => string",
          required: true,
        },
        {
          name: "observed",
          type: "number",
          required: true,
        },
        {
          name: "forecastLabel",
          type: "string",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "Point",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
        },
        {
          name: "value",
          type: "number",
          required: true,
        },
        {
          name: "lower",
          type: "number",
        },
        {
          name: "upper",
          type: "number",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
