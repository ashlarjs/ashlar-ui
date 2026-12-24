import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Edit a message with recipients, links and variable text."],
  usage: {
    imports: 'import { MailCompose } from "@/components/ui/mail-compose"',
    code: "<MailCompose contacts={contacts} recipients={recipients} subject={subject} body={body} variables={variables} labels={labels} onRecipientsChange={onRecipientsChange} onSubjectChange={onSubjectChange} onBodyChange={onBodyChange} onVariableChange={onVariableChange} onSend={onSend} />",
  },
  examples: [],
  api: [
    {
      name: "MailCompose",
      props: [
        {
          name: "contacts",
          type: "MailContact[]",
          required: true,
        },
        {
          name: "recipients",
          type: "MailContact[]",
          required: true,
        },
        {
          name: "subject",
          type: "string",
          required: true,
        },
        {
          name: "body",
          type: "string",
          required: true,
        },
        {
          name: "variables",
          type: "Record<string, string>",
          required: true,
        },
        {
          name: "links",
          type: "MailLinkMeta[]",
        },
        {
          name: "streaming",
          type: "boolean",
        },
        {
          name: "labels",
          type: "MailComposeLabels",
          required: true,
        },
        {
          name: "onRecipientsChange",
          type: "(next: MailContact[]) => void",
          required: true,
        },
        {
          name: "onSubjectChange",
          type: "(value: string) => void",
          required: true,
        },
        {
          name: "onBodyChange",
          type: "(value: string) => void",
          required: true,
        },
        {
          name: "onVariableChange",
          type: "(key: string, value: string) => void",
          required: true,
        },
        {
          name: "onSend",
          type: "() => void",
          required: true,
        },
        {
          name: "onStop",
          type: "() => void",
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "MailContact",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "name",
          type: "string",
          required: true,
        },
        {
          name: "email",
          type: "string",
          required: true,
        },
        {
          name: "role",
          type: "string",
        },
      ],
    },
    {
      name: "MailLinkMeta",
      props: [
        {
          name: "url",
          type: "string",
          required: true,
        },
        {
          name: "label",
          type: "string",
        },
        {
          name: "domain",
          type: "string",
        },
        {
          name: "brand",
          type: '"calendar" | "docs" | "drive" | "github" | "figma" | "web"',
        },
      ],
    },
    {
      name: "MailComposeLabels",
      props: [
        {
          name: "to",
          type: "string",
          required: true,
        },
        {
          name: "toPlaceholder",
          type: "string",
          required: true,
        },
        {
          name: "subject",
          type: "string",
          required: true,
        },
        {
          name: "subjectPlaceholder",
          type: "string",
          required: true,
        },
        {
          name: "bodyPlaceholder",
          type: "string",
          required: true,
        },
        {
          name: "drafting",
          type: "string",
          required: true,
        },
        {
          name: "ready",
          type: "string",
          required: true,
        },
        {
          name: "send",
          type: "string",
          required: true,
        },
        {
          name: "stop",
          type: "string",
          required: true,
        },
        {
          name: "editBody",
          type: "string",
          required: true,
        },
        {
          name: "previewBody",
          type: "string",
          required: true,
        },
        {
          name: "removeRecipient",
          type: "string",
          required: true,
        },
        {
          name: "noContacts",
          type: "string",
          required: true,
        },
        {
          name: "fillVariable",
          type: "string",
          required: true,
        },
        {
          name: "unresolvedCount",
          type: "(count: number) => string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
