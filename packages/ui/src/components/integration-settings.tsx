import { cn } from "../lib/utils";
import { Switch } from "./switch";
import { Input } from "./input";
import { Button } from "./button";
import { ChoiceSelect } from "./select";
import { createMemo, createSignal, For, onCleanup, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export type IntegrationSettingsProps = {
  /** Classes for the root element. */
  class?: string;
  serviceName: string;
  serviceGlyph: string;
  serviceSubtitle?: string;
  enabled: boolean;
  apiKey: string;
  siteUrl: string;
  timeZone: string;
  timeZones: readonly { value: string; label: string; offset: string }[];
  allowHttp?: boolean;
  dirty: boolean;
  saving?: boolean;
  savedAt?: string;
  onToggle: (enabled: boolean) => void;
  onApiKeyChange: (value: string) => void;
  onSiteUrlChange: (value: string) => void;
  onTimeZoneChange: (value: string) => void;
  onSave: () => void;
  onReset: () => void;
  labels: {
    toggleLabel: string;
    enabledStatus: string;
    disabledStatus: string;
    apiKeyLabel: string;
    apiKeyPlaceholder: string;
    apiKeyRequired: string;
    showKey: string;
    hideKey: string;
    copyKey: string;
    copiedKey: string;
    siteUrlLabel: string;
    siteUrlPlaceholder: string;
    siteValid: string;
    siteRequired: string;
    siteProtocolError: string;
    siteInvalidError: string;
    timeZoneLabel: string;
    unsavedMessage: string;
    savedMessage: string;
    savingMessage: string;
    cleanMessage: string;
    fixErrorsMessage: string;
    resetAction: string;
    saveAction: string;
    savingAction: string;
  };
};

export function IntegrationSettings(props: IntegrationSettingsProps): JSX.Element {
  const [showKey, setShowKey] = createSignal(false);
  const [copied, setCopied] = createSignal(false);
  let copyTimer: ReturnType<typeof setTimeout> | undefined;

  onCleanup(() => {
    if (copyTimer !== undefined) clearTimeout(copyTimer);
  });

  const apiKeyValid = createMemo(() => props.apiKey.trim().length > 0);

  const siteValidation = createMemo(() => {
    const raw = props.siteUrl.trim();
    if (!raw) return { valid: false, message: props.labels.siteRequired, origin: "" };
    try {
      const parsed = new URL(raw);
      const okProto = props.allowHttp
        ? parsed.protocol === "https:" || parsed.protocol === "http:"
        : parsed.protocol === "https:";
      if (!okProto) return { valid: false, message: props.labels.siteProtocolError, origin: "" };
      const host = parsed.hostname;
      const okHost =
        host.length > 0 &&
        (host === "localhost" ||
          (host.includes(".") && !host.startsWith(".") && !host.endsWith(".")));
      if (!okHost) return { valid: false, message: props.labels.siteInvalidError, origin: "" };
      return { valid: true, message: props.labels.siteValid, origin: parsed.origin };
    } catch {
      return { valid: false, message: props.labels.siteInvalidError, origin: "" };
    }
  });

  const isValid = createMemo(() => apiKeyValid() && siteValidation().valid);
  const canSave = createMemo(() => props.dirty && isValid() && !props.saving);
  const selectedZone = createMemo(() => props.timeZones.find((z) => z.value === props.timeZone));

  const barStatus = createMemo(() => {
    if (!isValid()) return { text: props.labels.fixErrorsMessage, tone: "text-destructive-text" };
    if (props.saving) return { text: props.labels.savingMessage, tone: "text-muted-foreground" };
    if (props.dirty) return { text: props.labels.unsavedMessage, tone: "text-foreground" };
    if (props.savedAt)
      return { text: `${props.labels.savedMessage} ${props.savedAt}`, tone: "text-success-text" };
    return { text: props.labels.cleanMessage, tone: "text-muted-foreground" };
  });

  const copyApiKey = () => {
    if (!props.apiKey) return;
    try {
      void navigator.clipboard?.writeText(props.apiKey);
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
    setCopied(true);
    if (copyTimer !== undefined) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    if (canSave()) props.onSave();
  };

  return (
    <form
      data-slot="integration-settings"
      onSubmit={handleSubmit}
      class={cn(
        "w-full max-w-lg overflow-hidden rounded-lg border border-border bg-card text-ui text-foreground",
        props.class,
      )}
    >
      <div class="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div class="flex min-w-0 items-center gap-2.5">
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-ui-sm font-medium">
            {props.serviceGlyph}
          </span>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h2 class="truncate font-medium text-foreground">{props.serviceName}</h2>
              <span
                class={`inline-flex shrink-0 items-center gap-1 text-ui-sm ${props.enabled ? "text-success-text" : "text-muted-foreground"}`}
              >
                <span class="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                {props.enabled ? props.labels.enabledStatus : props.labels.disabledStatus}
              </span>
            </div>
            <Show when={Boolean(props.serviceSubtitle)}>
              <p class="truncate text-ui-sm text-muted-foreground">{props.serviceSubtitle}</p>
            </Show>
          </div>
        </div>
        <Switch
          checked={props.enabled}
          aria-label={props.labels.toggleLabel}
          onChange={(v) => props.onToggle(v)}
        />
      </div>
      <div class="flex flex-col gap-3.5 px-4 py-3.5">
        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between gap-2">
            <label for="integration-api-key" class="text-ui-sm font-medium text-foreground">
              {props.labels.apiKeyLabel}
            </label>
            <div class="flex items-center gap-2.5 text-ui-sm">
              <Button
                size="sm"
                variant="ghost"
                type="button"
                aria-pressed={showKey() ? "true" : "false"}
                onClick={() => setShowKey((v) => !v)}
              >
                {showKey() ? props.labels.hideKey : props.labels.showKey}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                type="button"
                disabled={!props.apiKey}
                onClick={copyApiKey}
              >
                {copied() ? props.labels.copiedKey : props.labels.copyKey}
              </Button>
            </div>
          </div>
          <Input
            size="sm"
            id="integration-api-key"
            type={showKey() ? "text" : "password"}
            value={props.apiKey}
            autocomplete="off"
            spellcheck={false}
            placeholder={props.labels.apiKeyPlaceholder}
            aria-invalid={apiKeyValid() ? "false" : "true"}
            onInput={(e) => props.onApiKeyChange(e.currentTarget.value)}
            class="w-full font-mono"
          />
          <Show when={!apiKeyValid()}>
            <p class="text-ui-sm text-destructive-text">{props.labels.apiKeyRequired}</p>
          </Show>
        </div>
        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between gap-2">
            <label for="integration-site-url" class="text-ui-sm font-medium text-foreground">
              {props.labels.siteUrlLabel}
            </label>
            <span
              class={`text-ui-sm ${siteValidation().valid ? "text-success-text" : "text-destructive-text"}`}
            >
              {siteValidation().message}
            </span>
          </div>
          <Input
            size="sm"
            id="integration-site-url"
            type="url"
            value={props.siteUrl}
            spellcheck={false}
            placeholder={props.labels.siteUrlPlaceholder}
            aria-invalid={siteValidation().valid ? "false" : "true"}
            onInput={(e) => props.onSiteUrlChange(e.currentTarget.value)}
            class="w-full"
          />
          <Show when={siteValidation().valid && Boolean(siteValidation().origin)}>
            <p class="truncate text-ui-sm text-muted-foreground">{siteValidation().origin}</p>
          </Show>
        </div>
        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between gap-2">
            <label for="integration-timezone" class="text-ui-sm font-medium text-foreground">
              {props.labels.timeZoneLabel}
            </label>
            <Show when={Boolean(selectedZone())}>
              <span class="text-ui-sm text-muted-foreground tabular-nums">
                {selectedZone()?.offset}
              </span>
            </Show>
          </div>
          <ChoiceSelect
            id="integration-timezone"
            label={props.labels.timeZoneLabel}
            value={props.timeZone}
            options={props.timeZones.map((zone) => ({
              value: zone.value,
              label: `${zone.label} (${zone.offset})`,
            }))}
            onChange={(v) => props.onTimeZoneChange(v)}
          />
        </div>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted px-4 py-2.5">
        <span aria-live="polite" class={`text-ui-sm tabular-nums ${barStatus().tone}`}>
          {barStatus().text}
        </span>
        <div class="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            type="button"
            disabled={!props.dirty || Boolean(props.saving)}
            onClick={() => props.onReset()}
          >
            {props.labels.resetAction}
          </Button>
          <Button size="sm" variant="default" type="submit" disabled={!canSave()}>
            {props.saving ? props.labels.savingAction : props.labels.saveAction}
          </Button>
        </div>
      </div>
    </form>
  );
}
