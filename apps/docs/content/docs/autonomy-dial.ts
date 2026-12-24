import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Set the level of supervision and see which actions need approval."],
  usage: {
    imports: 'import { AutonomyDial } from "@/components/ui/autonomy-dial"',
    code: "<AutonomyDial level={level} stops={stops} actions={actions} labels={labels} onChangeLevel={onChangeLevel} onToggleLock={onToggleLock} />",
  },
  examples: [],
  api: [
    {
      name: "AutonomyDial",
      props: [
        {
          name: "level",
          type: "AutonomyLevel",
          required: true,
        },
        {
          name: "stops",
          type: "readonly AutonomyStop[]",
          required: true,
        },
        {
          name: "actions",
          type: "readonly AutonomyAction[]",
          required: true,
        },
        {
          name: "labels",
          type: "AutonomyDialLabels",
          required: true,
        },
        {
          name: "onChangeLevel",
          type: "(level: AutonomyLevel) => void",
          required: true,
        },
        {
          name: "onToggleLock",
          type: "(actionId: string) => void",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "AutonomyStop",
      props: [
        {
          name: "level",
          type: "AutonomyLevel",
          required: true,
        },
        {
          name: "label",
          type: "string",
          required: true,
        },
        {
          name: "description",
          type: "string",
          required: true,
        },
      ],
    },
    {
      name: "AutonomyAction",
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
          name: "detail",
          type: "string",
        },
        {
          name: "minLevel",
          type: "AutonomyLevel",
          required: true,
        },
        {
          name: "locked",
          type: "boolean",
          required: true,
        },
      ],
    },
    {
      name: "AutonomyDialLabels",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "dialAriaLabel",
          type: "string",
          required: true,
        },
        {
          name: "runsOnOwn",
          type: "string",
          required: true,
        },
        {
          name: "asksFirst",
          type: "string",
          required: true,
        },
        {
          name: "alwaysAsksBadge",
          type: "string",
          required: true,
        },
        {
          name: "lockAction",
          type: "string",
          required: true,
        },
        {
          name: "unlockAction",
          type: "string",
          required: true,
        },
        {
          name: "emptyActions",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
