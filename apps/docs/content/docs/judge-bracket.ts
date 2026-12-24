import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect head-to-head comparisons and see how a result was selected."],
  usage: {
    imports: 'import { JudgeBracket } from "@/components/ui/judge-bracket"',
    code: "<JudgeBracket entries={entries} matches={matches} selectedMatchId={selectedMatchId} labels={labels} onSelectMatch={onSelectMatch} />",
  },
  examples: [],
  api: [
    {
      name: "JudgeBracket",
      props: [
        {
          name: "entries",
          type: "readonly BracketEntry[]",
          required: true,
        },
        {
          name: "matches",
          type: "readonly BracketMatch[]",
          required: true,
        },
        {
          name: "selectedMatchId",
          type: "string | null",
          required: true,
        },
        {
          name: "labels",
          type: "JudgeBracketLabels",
          required: true,
        },
        {
          name: "onSelectMatch",
          type: "(matchId: string | null) => void",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "BracketEntry",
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
        {
          name: "meta",
          type: "string",
        },
        {
          name: "answer",
          type: "string",
          required: true,
        },
      ],
    },
    {
      name: "BracketMatch",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "round",
          type: "number",
          required: true,
        },
        {
          name: "slot",
          type: "number",
          required: true,
        },
        {
          name: "aId",
          type: "string",
          required: true,
        },
        {
          name: "bId",
          type: "string",
          required: true,
        },
        {
          name: "winnerId",
          type: "string",
          required: true,
        },
        {
          name: "scoreA",
          type: "string",
        },
        {
          name: "scoreB",
          type: "string",
        },
        {
          name: "reason",
          type: "string",
          required: true,
        },
        {
          name: "criteria",
          type: "readonly string[]",
        },
      ],
    },
    {
      name: "JudgeBracketLabels",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "bracketAriaLabel",
          type: "string",
          required: true,
        },
        {
          name: "roundNames",
          type: "readonly string[]",
          required: true,
        },
        {
          name: "champion",
          type: "string",
          required: true,
        },
        {
          name: "winner",
          type: "string",
          required: true,
        },
        {
          name: "eliminated",
          type: "string",
          required: true,
        },
        {
          name: "whyHeading",
          type: "string",
          required: true,
        },
        {
          name: "openMatchHint",
          type: "string",
          required: true,
        },
        {
          name: "closeDetail",
          type: "string",
          required: true,
        },
        {
          name: "emptyBracket",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
