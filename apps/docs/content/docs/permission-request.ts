import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect the scope of a request and grant or revoke access."],
  usage: {
    imports: 'import { PermissionRequest } from "@/components/ui/permission-request"',
    code: "<PermissionRequest id={id} agent={agent} right={right} reason={reason} effects={effects} status={status} labels={labels} onAllow={onAllow} onDeny={onDeny} onRevoke={onRevoke} />",
  },
  examples: [],
  api: [
    {
      name: "PermissionRequest",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "agent",
          type: "string",
          required: true,
        },
        {
          name: "agentRole",
          type: "string",
        },
        {
          name: "right",
          type: "string",
          required: true,
        },
        {
          name: "scope",
          type: "string",
        },
        {
          name: "reason",
          type: "string",
          required: true,
        },
        {
          name: "effects",
          type: "PermissionEffect[]",
          required: true,
        },
        {
          name: "status",
          type: "PermissionStatus",
          required: true,
        },
        {
          name: "grant",
          type: "PermissionGrant",
        },
        {
          name: "expiresAt",
          type: "number",
        },
        {
          name: "labels",
          type: "PermissionRequestLabels",
          required: true,
        },
        {
          name: "onAllow",
          type: "(id: string, grant: PermissionGrant) => void",
          required: true,
        },
        {
          name: "onDeny",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "onRevoke",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "class",
          type: "string",
        },
      ],
    },
    {
      name: "PermissionEffect",
      props: [
        {
          name: "action",
          type: "string",
          required: true,
        },
        {
          name: "target",
          type: "string",
          required: true,
        },
      ],
    },
    {
      name: "PermissionRequestLabels",
      props: [
        {
          name: "who",
          type: "string",
          required: true,
        },
        {
          name: "why",
          type: "string",
          required: true,
        },
        {
          name: "whatHappens",
          type: "string",
          required: true,
        },
        {
          name: "allowOnce",
          type: "string",
          required: true,
        },
        {
          name: "allowHour",
          type: "string",
          required: true,
        },
        {
          name: "allowAlways",
          type: "string",
          required: true,
        },
        {
          name: "deny",
          type: "string",
          required: true,
        },
        {
          name: "revoke",
          type: "string",
          required: true,
        },
        {
          name: "reopen",
          type: "string",
          required: true,
        },
        {
          name: "showDetails",
          type: "string",
          required: true,
        },
        {
          name: "hideDetails",
          type: "string",
          required: true,
        },
        {
          name: "denied",
          type: "string",
          required: true,
        },
        {
          name: "expired",
          type: "string",
          required: true,
        },
        {
          name: "grants",
          type: "Record<PermissionGrant, string>",
          required: true,
        },
        {
          name: "remainingMinutes",
          type: "(minutes: number) => string",
          required: true,
        },
      ],
    },
  ],
  notes: [
    {
      title: "Application responsibilities",
      body: "Validate permissions on the server. Update the displayed state after your application acknowledges the action.",
    },
  ],
} satisfies ComponentDoc;
