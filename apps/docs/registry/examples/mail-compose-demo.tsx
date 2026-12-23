import { Button } from "@ashlar-ui/ui/components/button";
import { createSignal, Show, onCleanup } from "solid-js";
import {
  MailCompose,
  type MailContact,
  type MailLinkMeta,
} from "@ashlar-ui/ui/components/mail-compose";

const CONTACTS: MailContact[] = [
  { id: "c1", name: "Clara Cheung", email: "clara@northstar.hk", role: "Design Lead" },
  { id: "c2", name: "Devon Patel", email: "devon@northstar.hk", role: "Engineering" },
  { id: "c3", name: "Hannah Lin", email: "hannah@northstar.hk", role: "Product" },
  { id: "c4", name: "Mateo Silva", email: "mateo@northstar.hk", role: "Operations" },
];

const LINKS: MailLinkMeta[] = [
  { url: "https://example.com/file/ashlar-release-spec", label: "Release Spec", brand: "figma" },
  { url: "https://example.com/q4-rollout", label: "Rollout Brief", brand: "docs" },
  { url: "https://example.com/review-slot", label: "Thu 15:00 Review", brand: "calendar" },
];

const FULL_BODY = `Hi {recipient_name},

Here is the updated handoff ahead of our {launch_date} rollout for {team_name}.

1. Visual tokens and mobile baselines are ready in [Release Spec](https://example.com/file/ashlar-release-spec).
2. Staging checklist and fallback steps live in [Rollout Brief](https://example.com/q4-rollout).
3. Please confirm if [Thu 15:00 Review](https://example.com/review-slot) still works for sign-off.

Best,
Alex`;

export default function MailComposeDemo() {
  const [recipients, setRecipients] = createSignal<MailContact[]>([CONTACTS[0]!]);
  const [subject, setSubject] = createSignal("Q4 release handoff & Thursday sign-off");
  const [body, setBody] = createSignal(FULL_BODY);
  const [variables, setVariables] = createSignal<Record<string, string>>({
    recipient_name: "Clara",
    launch_date: "",
    team_name: "Studio Web",
  });
  const [streaming, setStreaming] = createSignal(false);
  const [sentNote, setSentNote] = createSignal("");
  let timer: ReturnType<typeof setInterval> | undefined;

  const stopStream = () => {
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
    setStreaming(false);
  };
  onCleanup(() => clearInterval(timer));

  const replayDraft = () => {
    stopStream();
    setSentNote("");
    setBody("");
    setStreaming(true);
    let cursor = 0;
    timer = setInterval(() => {
      cursor = Math.min(FULL_BODY.length, cursor + 8);
      setBody(FULL_BODY.slice(0, cursor));
      if (cursor >= FULL_BODY.length) stopStream();
    }, 35);
  };

  return (
    <div class="w-full min-w-0 mx-auto max-w-2xl space-y-3 p-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <Button size="sm" variant="outline" type="button" onClick={replayDraft}>
          Watch agent draft
        </Button>
        <Show when={sentNote()}>
          <span class="text-ui-sm text-success-text">{sentNote()}</span>
        </Show>
      </div>
      <MailCompose
        contacts={CONTACTS}
        recipients={recipients()}
        subject={subject()}
        body={body()}
        variables={variables()}
        links={LINKS}
        streaming={streaming()}
        labels={{
          to: "To",
          toPlaceholder: "Add contact…",
          subject: "Subject",
          subjectPlaceholder: "Email subject",
          bodyPlaceholder: "Write email with {variables} and links…",
          drafting: "Agent is drafting…",
          ready: "All variables filled · Ready to send",
          send: "Send email",
          stop: "Stop",
          editBody: "Edit source",
          previewBody: "Done editing",
          removeRecipient: "Remove",
          noContacts: "No matching contacts",
          fillVariable: "Edit variable",
          unresolvedCount: (n) => `${n} variable${n === 1 ? "" : "s"} left to fill`,
        }}
        onRecipientsChange={setRecipients}
        onSubjectChange={setSubject}
        onBodyChange={setBody}
        onVariableChange={(k, v) => setVariables((prev) => ({ ...prev, [k]: v }))}
        onStop={stopStream}
        onSend={() =>
          setSentNote(
            `Sent to ${recipients()
              .map((r) => r.name)
              .join(", ")}`,
          )
        }
      />
    </div>
  );
}
