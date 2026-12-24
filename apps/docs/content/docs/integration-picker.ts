import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Search services and inspect a connection before selecting it."],
  usage: {
    imports: 'import { IntegrationPicker } from "@/components/ui/integration-picker"',
    code: "<IntegrationPicker items={items} selectedId={selectedId} query={query} onSelect={onSelect} onQueryChange={onQueryChange} onConnect={onConnect} onDisconnect={onDisconnect} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "IntegrationPicker",
      props: [
        {
          name: "items",
          type: 'readonly { id: string; name: string; glyph: string; category: string; summary: string; capabilities: readonly string[]; status: "connected" | "disconnected" | "error"; account?: string; endpoint?: string; lastSynced?: string; statusDetail?: string; }[]',
          required: true,
        },
        {
          name: "selectedId",
          type: "string | null",
          required: true,
        },
        {
          name: "query",
          type: "string",
          required: true,
        },
        {
          name: "onSelect",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "onQueryChange",
          type: "(query: string) => void",
          required: true,
        },
        {
          name: "onConnect",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "onDisconnect",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "onConfigure",
          type: "(id: string) => void",
        },
        {
          name: "labels",
          type: "{ title: string; searchPlaceholder: string; searchLabel: string; clearSearch: string; listLabel: string; empty: string; serviceTileTitle: string; connectionTileTitle: string; capabilitiesLabel: string; accountLabel: string; endpointLabel: string; lastSyncedLabel: string; notConnectedValue: string; statusConnected: string; statusDisconnected: string; statusError: string; connectAction: string; reconnectAction: string; configureAction: string; disconnectAction: string; }",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
