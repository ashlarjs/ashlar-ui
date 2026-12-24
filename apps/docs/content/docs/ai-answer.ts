import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Read a streaming answer, inspect its references and rate the response."],
  usage: {
    imports: 'import { AiAnswer } from "@/components/ui/ai-answer"',
    code: "<AiAnswer blocks={blocks} sources={sources} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "AiAnswer",
      props: [
        {
          name: "blocks",
          type: "readonly AiAnswerBlock[]",
          required: true,
        },
        {
          name: "sources",
          type: "readonly AiAnswerSource[]",
          required: true,
        },
        {
          name: "followUps",
          type: "readonly AiAnswerFollowUp[]",
        },
        {
          name: "streaming",
          type: "boolean",
        },
        {
          name: "copied",
          type: "boolean",
        },
        {
          name: "feedback",
          type: '"up" | "down" | null',
        },
        {
          name: "labels",
          type: "AiAnswerLabels",
          required: true,
        },
        {
          name: "onCopy",
          type: "() => void",
        },
        {
          name: "onRegenerate",
          type: "() => void",
        },
        {
          name: "onFeedback",
          type: '(value: "up" | "down" | null) => void',
        },
        {
          name: "onFollowUp",
          type: "(followUp: AiAnswerFollowUp) => void",
        },
        {
          name: "onSelectSource",
          type: "(source: AiAnswerSource) => void",
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "AiAnswerSource",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "index",
          type: "number",
          required: true,
        },
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "domain",
          type: "string",
          required: true,
        },
        {
          name: "excerpt",
          type: "string",
          required: true,
        },
        {
          name: "publishedAt",
          type: "string",
        },
        {
          name: "href",
          type: "string",
        },
      ],
    },
    {
      name: "AiAnswerBlock",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "runs",
          type: "readonly AiAnswerRun[]",
          required: true,
        },
      ],
    },
    {
      name: "AiAnswerFollowUp",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "label",
          type: "string",
          required: true,
        },
      ],
    },
    {
      name: "AiAnswerLabels",
      props: [
        {
          name: "streaming",
          type: "string",
          required: true,
        },
        {
          name: "sourcesHeading",
          type: "string",
          required: true,
        },
        {
          name: "copy",
          type: "string",
          required: true,
        },
        {
          name: "copied",
          type: "string",
          required: true,
        },
        {
          name: "regenerate",
          type: "string",
          required: true,
        },
        {
          name: "helpful",
          type: "string",
          required: true,
        },
        {
          name: "notHelpful",
          type: "string",
          required: true,
        },
        {
          name: "followUpsHeading",
          type: "string",
          required: true,
        },
        {
          name: "closePreview",
          type: "string",
          required: true,
        },
        {
          name: "openSource",
          type: "string",
          required: true,
        },
        {
          name: "citationPrefix",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
