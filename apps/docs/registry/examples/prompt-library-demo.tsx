import { createSignal, Show } from "solid-js";
import { PromptLibrary, type PromptTemplate } from "@ashlar-ui/ui/components/prompt-library";

const TEMPLATES: PromptTemplate[] = [
  {
    id: "release-note",
    title: "Release note",
    category: "Product",
    body: "Write a {tone} changelog entry for {feature} aimed at {audience}. Highlight {benefit} and explain how {feature} saves time.",
    placeholders: {
      tone: "concise",
      feature: "Branching prompts",
      audience: "team admins",
      benefit: "instant comparison",
    },
  },
  {
    id: "incident-postmortem",
    title: "Postmortem summary",
    category: "Engineering",
    body: "Summarize the {severity} incident in {service} lasting {duration}. Root cause was {cause}; list three follow-up actions.",
    placeholders: {
      severity: "SEV-2",
      service: "billing-worker",
      duration: "18 minutes",
      cause: "stale pool timeout",
    },
  },
  {
    id: "customer-reply",
    title: "Customer follow-up",
    category: "Support",
    body: "Reply to {customer} regarding {topic} with a {timeframe} update and include a clear next step for {owner}.",
    placeholders: {
      customer: "Acme Studio",
      topic: "SSO setup",
      timeframe: "same-day",
      owner: "their IT lead",
    },
  },
];

export default function PromptLibraryDemo() {
  const [selectedId, setSelectedId] = createSignal(TEMPLATES[0]!.id);
  const [store, setStore] = createSignal<Record<string, Record<string, string>>>({
    "release-note": { tone: "crisp", feature: "Prompt rail" },
  });
  const [lastUsed, setLastUsed] = createSignal("");

  const currentValues = () => store()[selectedId()] ?? {};
  const setValue = (key: string, value: string) => {
    const id = selectedId();
    setStore((prev) => ({ ...prev, [id]: { ...(prev[id] ?? {}), [key]: value } }));
  };
  const resetCurrent = () => {
    const id = selectedId();
    setStore((prev) => ({ ...prev, [id]: {} }));
  };

  return (
    <div class="w-full min-w-0 mx-auto max-w-3xl space-y-3 p-4">
      <PromptLibrary
        templates={TEMPLATES}
        selectedId={selectedId()}
        values={currentValues()}
        labels={{
          searchPlaceholder: "Filter templates…",
          emptyTemplates: "No matching templates",
          fillHeading: "Type directly into the highlighted blanks",
          assembledHeading: "Assembled prompt",
          progress: (filled, total) => `${filled} / ${total} filled`,
          ready: "Ready to use",
          usePrompt: "Use prompt",
          reset: "Clear",
          variableInputLabel: (name) => `Variable ${name}`,
          varCount: (n) => `${n} var${n === 1 ? "" : "s"}`,
        }}
        onSelectTemplate={(id) => {
          setSelectedId(id);
          setLastUsed("");
        }}
        onValueChange={setValue}
        onResetValues={resetCurrent}
        onUse={(assembled, tpl) => setLastUsed(`[${tpl.title}] ${assembled}`)}
      />
      <Show when={lastUsed()}>
        <div class="rounded-lg border border-border bg-muted px-3 py-2 text-ui-sm text-success-text">
          {lastUsed()}
        </div>
      </Show>
    </div>
  );
}
