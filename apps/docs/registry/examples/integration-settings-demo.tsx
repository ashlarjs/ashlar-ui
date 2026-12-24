import { createMemo, createSignal, onCleanup } from "solid-js";
import { IntegrationSettings } from "@ashlar-ui/ui/components/integration-settings";
import type { IntegrationSettingsProps } from "@ashlar-ui/ui/components/integration-settings";

const TIME_ZONES: IntegrationSettingsProps["timeZones"] = [
  { value: "Asia/Hong_Kong", label: "Hong Kong", offset: "UTC+08:00" },
  { value: "Asia/Tokyo", label: "Tokyo", offset: "UTC+09:00" },
  { value: "Europe/London", label: "London", offset: "UTC+00:00" },
  { value: "America/New_York", label: "New York", offset: "UTC-05:00" },
  { value: "America/Los_Angeles", label: "San Francisco", offset: "UTC-08:00" },
  { value: "UTC", label: "Coordinated Universal Time", offset: "UTC+00:00" },
];

const LABELS: IntegrationSettingsProps["labels"] = {
  toggleLabel: "Enable webhook relay",
  enabledStatus: "Active",
  disabledStatus: "Paused",
  apiKeyLabel: "API key",
  apiKeyPlaceholder: "Enter secret token",
  apiKeyRequired: "API key is required.",
  showKey: "Reveal",
  hideKey: "Hide",
  copyKey: "Copy",
  copiedKey: "Copied",
  siteUrlLabel: "Site address",
  siteUrlPlaceholder: "https://hooks.example.com",
  siteValid: "Valid HTTPS origin",
  siteRequired: "Site address is required",
  siteProtocolError: "Must start with https://",
  siteInvalidError: "Enter a valid host address",
  timeZoneLabel: "Reporting time zone",
  unsavedMessage: "Unsaved changes",
  savedMessage: "Saved at",
  savingMessage: "Saving changes...",
  cleanMessage: "All changes synced",
  fixErrorsMessage: "Fix highlighted fields to save",
  resetAction: "Discard",
  saveAction: "Save changes",
  savingAction: "Saving...",
};

export default function IntegrationSettingsDemo() {
  const initial = {
    enabled: true,
    apiKey: "ash_live_9f4c2a8b1e7d630f4c9a",
    siteUrl: "https://hooks.acme.example/v2/events",
    timeZone: "Asia/Hong_Kong",
  };
  const [saved, setSaved] = createSignal(initial);
  const [enabled, setEnabled] = createSignal(initial.enabled);
  const [apiKey, setApiKey] = createSignal(initial.apiKey);
  const [siteUrl, setSiteUrl] = createSignal(initial.siteUrl);
  const [timeZone, setTimeZone] = createSignal(initial.timeZone);
  const [saving, setSaving] = createSignal(false);
  const [savedAt, setSavedAt] = createSignal<string | undefined>("14:20");

  let saveTimer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => {
    if (saveTimer !== undefined) clearTimeout(saveTimer);
  });

  const dirty = createMemo(() => {
    const s = saved();
    return (
      enabled() !== s.enabled ||
      apiKey() !== s.apiKey ||
      siteUrl() !== s.siteUrl ||
      timeZone() !== s.timeZone
    );
  });

  const handleSave = () => {
    setSaving(true);
    if (saveTimer !== undefined) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      setSaved({ enabled: enabled(), apiKey: apiKey(), siteUrl: siteUrl(), timeZone: timeZone() });
      const now = new Date();
      setSavedAt(
        `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
      );
      setSaving(false);
    }, 350);
  };

  const handleReset = () => {
    const s = saved();
    setEnabled(s.enabled);
    setApiKey(s.apiKey);
    setSiteUrl(s.siteUrl);
    setTimeZone(s.timeZone);
  };

  return (
    <IntegrationSettings
      serviceName="Acme Webhook Relay"
      serviceGlyph="WR"
      serviceSubtitle="Production event ingestion"
      enabled={enabled()}
      apiKey={apiKey()}
      siteUrl={siteUrl()}
      timeZone={timeZone()}
      timeZones={TIME_ZONES}
      dirty={dirty()}
      saving={saving()}
      savedAt={savedAt()}
      onToggle={setEnabled}
      onApiKeyChange={setApiKey}
      onSiteUrlChange={setSiteUrl}
      onTimeZoneChange={setTimeZone}
      onSave={handleSave}
      onReset={handleReset}
      labels={LABELS}
    />
  );
}
