import { createSignal } from "solid-js";
import { IntegrationPicker } from "@ashlar-ui/ui/components/integration-picker";
import type { IntegrationPickerProps } from "@ashlar-ui/ui/components/integration-picker";

const INITIAL_ITEMS: IntegrationPickerProps["items"] = [
  {
    id: "github",
    name: "GitHub",
    glyph: "GH",
    category: "Source control",
    summary: "Sync pull requests, commit checks and deployment hooks.",
    capabilities: ["Webhooks", "PR status", "Releases"],
    status: "connected",
    account: "acme-labs",
    endpoint: "https://api.github.com/orgs/acme-labs",
    lastSynced: "2 min ago",
  },
  {
    id: "linear",
    name: "Linear",
    glyph: "LN",
    category: "Issue tracking",
    summary: "Link issues to branches and mirror workflow state changes.",
    capabilities: ["Issues", "Cycles", "Comments"],
    status: "connected",
    account: "Product Eng",
    endpoint: "https://api.linear.app/graphql",
    lastSynced: "6 min ago",
  },
  {
    id: "slack",
    name: "Slack",
    glyph: "SL",
    category: "Messaging",
    summary: "Deliver incident alerts and digest cards into channels.",
    capabilities: ["Alerts", "Slash commands"],
    status: "error",
    account: "acme-hq.slack.com",
    endpoint: "https://hooks.slack.com/services/T00/B00",
    lastSynced: "1 hr ago",
    statusDetail: "OAuth token expired. Reconnect to resume delivery.",
  },
  {
    id: "figma",
    name: "Figma",
    glyph: "FG",
    category: "Design",
    summary: "Inspect component frames and publish token snapshots.",
    capabilities: ["Frames", "Design tokens"],
    status: "disconnected",
  },
  {
    id: "sentry",
    name: "Sentry",
    glyph: "SN",
    category: "Observability",
    summary: "Attach stack traces and release regressions to tasks.",
    capabilities: ["Errors", "Release health"],
    status: "disconnected",
  },
];

const LABELS: IntegrationPickerProps["labels"] = {
  title: "Integrations",
  searchPlaceholder: "Search services or capabilities...",
  searchLabel: "Search integrations",
  clearSearch: "Clear",
  listLabel: "Available services",
  empty: "No matching integrations found.",
  serviceTileTitle: "Service",
  connectionTileTitle: "Connection",
  capabilitiesLabel: "Capabilities",
  accountLabel: "Workspace",
  endpointLabel: "Endpoint",
  lastSyncedLabel: "Last synced",
  notConnectedValue: "Not configured",
  statusConnected: "Connected",
  statusDisconnected: "Disconnected",
  statusError: "Needs attention",
  connectAction: "Connect service",
  reconnectAction: "Reconnect",
  configureAction: "Open settings",
  disconnectAction: "Disconnect",
};

export default function IntegrationPickerDemo() {
  const [items, setItems] = createSignal(INITIAL_ITEMS);
  const [selectedId, setSelectedId] = createSignal<string | null>("github");
  const [query, setQuery] = createSignal("");
  const [lastAction, setLastAction] = createSignal("");

  const handleConnect = (id: string) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? {
              ...it,
              status: "connected",
              account: it.account ?? "acme-workspace",
              endpoint: it.endpoint ?? `https://api.${it.id}.example/v1`,
              lastSynced: "Just now",
              statusDetail: undefined,
            }
          : it,
      ),
    );
    setLastAction(`Connected ${id}`);
  };

  const handleDisconnect = (id: string) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? {
              ...it,
              status: "disconnected",
              account: undefined,
              endpoint: undefined,
              lastSynced: undefined,
              statusDetail: undefined,
            }
          : it,
      ),
    );
    setLastAction(`Disconnected ${id}`);
  };

  return (
    <div class="flex flex-col gap-2">
      <IntegrationPicker
        items={items()}
        selectedId={selectedId()}
        query={query()}
        onSelect={setSelectedId}
        onQueryChange={setQuery}
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
        onConfigure={(id) => setLastAction(`Opened settings for ${id}`)}
        labels={LABELS}
      />
      {lastAction() && <p class="text-ui-sm text-muted-foreground">{lastAction()}</p>}
    </div>
  );
}
