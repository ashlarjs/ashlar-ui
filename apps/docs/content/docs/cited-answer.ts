import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Connect a statement to a passage from its source."],
  usage: {
    imports: 'import { CitedAnswer } from "@/components/ui/cited-answer"',
    code: "<CitedAnswer sentences={sentences} citations={citations} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "CitedAnswer",
      props: [
        {
          name: "sentences",
          type: "readonly CitedSentence[]",
          required: true,
        },
        {
          name: "citations",
          type: "readonly CitedPassage[]",
          required: true,
        },
        {
          name: "expandedId",
          type: "string | null",
        },
        {
          name: "onExpandedChange",
          type: "(id: string | null) => void",
        },
        {
          name: "labels",
          type: "CitedAnswerLabels",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "CitedSentence",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "text",
          type: "string",
          required: true,
        },
        {
          name: "citationIds",
          type: "readonly string[]",
          required: true,
        },
      ],
    },
    {
      name: "CitedPassage",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "number",
          type: "number",
          required: true,
        },
        {
          name: "sourceTitle",
          type: "string",
          required: true,
        },
        {
          name: "sourceMeta",
          type: "string",
          required: true,
        },
        {
          name: "passage",
          type: "string",
          required: true,
        },
        {
          name: "matchedTerms",
          type: "readonly string[]",
          required: true,
        },
      ],
    },
    {
      name: "CitedAnswerLabels",
      props: [
        {
          name: "answerHeading",
          type: "string",
          required: true,
        },
        {
          name: "sourcesHeading",
          type: "string",
          required: true,
        },
        {
          name: "expandHint",
          type: "string",
          required: true,
        },
        {
          name: "matchedWordsLabel",
          type: "string",
          required: true,
        },
        {
          name: "collapse",
          type: "string",
          required: true,
        },
        {
          name: "expand",
          type: "string",
          required: true,
        },
        {
          name: "citationAriaPrefix",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
