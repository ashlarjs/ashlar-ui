import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Review connection details and save validated changes."],
  usage: {
    imports: 'import { IntegrationSettings } from "@/components/ui/integration-settings"',
    code: "<IntegrationSettings serviceName={serviceName} serviceGlyph={serviceGlyph} enabled={enabled} apiKey={apiKey} siteUrl={siteUrl} timeZone={timeZone} timeZones={timeZones} dirty={dirty} onToggle={onToggle} onApiKeyChange={onApiKeyChange} onSiteUrlChange={onSiteUrlChange} onTimeZoneChange={onTimeZoneChange} onSave={onSave} onReset={onReset} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "IntegrationSettings",
      props: [
        {
          name: "serviceName",
          type: "string",
          required: true,
        },
        {
          name: "serviceGlyph",
          type: "string",
          required: true,
        },
        {
          name: "serviceSubtitle",
          type: "string",
        },
        {
          name: "enabled",
          type: "boolean",
          required: true,
        },
        {
          name: "apiKey",
          type: "string",
          required: true,
        },
        {
          name: "siteUrl",
          type: "string",
          required: true,
        },
        {
          name: "timeZone",
          type: "string",
          required: true,
        },
        {
          name: "timeZones",
          type: "readonly { value: string; label: string; offset: string }[]",
          required: true,
        },
        {
          name: "allowHttp",
          type: "boolean",
        },
        {
          name: "dirty",
          type: "boolean",
          required: true,
        },
        {
          name: "saving",
          type: "boolean",
        },
        {
          name: "savedAt",
          type: "string",
        },
        {
          name: "onToggle",
          type: "(enabled: boolean) => void",
          required: true,
        },
        {
          name: "onApiKeyChange",
          type: "(value: string) => void",
          required: true,
        },
        {
          name: "onSiteUrlChange",
          type: "(value: string) => void",
          required: true,
        },
        {
          name: "onTimeZoneChange",
          type: "(value: string) => void",
          required: true,
        },
        {
          name: "onSave",
          type: "() => void",
          required: true,
        },
        {
          name: "onReset",
          type: "() => void",
          required: true,
        },
        {
          name: "labels",
          type: "{ toggleLabel: string; enabledStatus: string; disabledStatus: string; apiKeyLabel: string; apiKeyPlaceholder: string; apiKeyRequired: string; showKey: string; hideKey: string; copyKey: string; copiedKey: string; siteUrlLabel: string; siteUrlPlaceholder: string; siteValid: string; siteRequired: string; siteProtocolError: string; siteInvalidError: string; timeZoneLabel: string; unsavedMessage: string; savedMessage: string; savingMessage: string; cleanMessage: string; fixErrorsMessage: string; resetAction: string; saveAction: string; savingAction: string; }",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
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
