import { createSignal, onCleanup } from "solid-js";
import { WritingAssistant } from "@ashlar-ui/ui/components/writing-assistant";

type Msg = { id: string; role: "user" | "assistant"; content: string; streaming?: boolean };

const SUGGESTIONS = [
  {
    id: "tighten",
    label: "Tighten opening",
    prompt: "Tighten the opening paragraph for busy readers.",
  },
  {
    id: "warmer",
    label: "Warmer tone",
    prompt: "Rewrite the closing so it feels warmer and direct.",
  },
  {
    id: "bullets",
    label: "Key takeaways",
    prompt: "Summarize the draft into three concise takeaways.",
  },
];

const REPLIES: Record<string, string> = {
  tighten:
    "We cut onboarding time by 42% this quarter by replacing three manual approval forms with one guided setup flow.",
  warmer:
    "Thanks for walking through the draft with us—let us know if Friday morning still works for a quick sign-off.",
  bullets:
    "1) Setup now completes in under four minutes. 2) Approval drop-off fell by half. 3) Mobile check-in ships next sprint.",
  default:
    "Here is a cleaner revision: Focus the first sentence on the outcome, keep each follow-up under twenty words, and end with one clear next step.",
};

const DICTATION_WORDS = [
  "Please",
  "make",
  "the",
  "release",
  "note",
  "shorter",
  "and",
  "highlight",
  "faster",
  "startup.",
];

const LABELS = {
  title: "Writing Assistant",
  subtitle: "Drafts, edits, and voice dictation",
  placeholder: "Ask for an edit or press Dictate...",
  send: "Send",
  stop: "Stop",
  dictateStart: "Dictate",
  dictateStop: "Stop dictation",
  dictatingStatus: "Listening...",
  streamingStatus: "Writing...",
  readyStatus: "Ready",
  suggestionsLabel: "Suggested prompts",
  applyReply: "Insert into draft",
  clear: "Clear",
  emptyPrompt: "Pick a suggestion or dictate a note to start.",
  logAria: "Writing assistant conversation",
};

export default function WritingAssistantDemo() {
  const [messages, setMessages] = createSignal<Msg[]>([
    {
      id: "m0",
      role: "assistant",
      content: "Ready when you are—choose a quick edit below or dictate your changes.",
    },
  ]);
  const [draft, setDraft] = createSignal("");
  const [streaming, setStreaming] = createSignal(false);
  const [dictating, setDictating] = createSignal(false);
  const [dictationLevels, setDictationLevels] = createSignal<number[]>([
    0.2, 0.4, 0.3, 0.5, 0.25, 0.45,
  ]);
  const [dictationPreview, setDictationPreview] = createSignal("");
  const [notice, setNotice] = createSignal("");

  let streamTimer: ReturnType<typeof setInterval> | undefined;
  let dictateTimer: ReturnType<typeof setInterval> | undefined;

  const stopStream = () => {
    if (streamTimer) clearInterval(streamTimer);
    streamTimer = undefined;
    setStreaming(false);
    setMessages((list) => list.map((m) => (m.streaming ? { ...m, streaming: false } : m)));
  };

  const stopDictation = () => {
    if (dictateTimer) clearInterval(dictateTimer);
    dictateTimer = undefined;
    const spoken = dictationPreview().trim();
    if (spoken) setDraft((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken));
    setDictationPreview("");
    setDictating(false);
  };

  onCleanup(() => {
    clearInterval(streamTimer);
    clearInterval(dictateTimer);
  });

  const startReply = (prompt: string, key = "default") => {
    if (dictating()) stopDictation();
    const userMsg: Msg = { id: `u-${Date.now()}`, role: "user", content: prompt };
    const replyId = `a-${Date.now() + 1}`;
    const full = REPLIES[key] ?? REPLIES.default!;
    let pos = 0;
    setDraft("");
    setStreaming(true);
    setMessages((list) => [
      ...list,
      userMsg,
      { id: replyId, role: "assistant", content: "", streaming: true },
    ]);

    streamTimer = setInterval(() => {
      pos += 6;
      const chunk = full.slice(0, pos);
      const done = pos >= full.length;
      setMessages((list) =>
        list.map((m) => (m.id === replyId ? { ...m, content: chunk, streaming: !done } : m)),
      );
      if (done) stopStream();
    }, 65);
  };

  const toggleDictation = () => {
    if (dictating()) {
      stopDictation();
      return;
    }
    setDictating(true);
    setDictationPreview("");
    let idx = 0;
    dictateTimer = setInterval(() => {
      setDictationLevels((lvls) => lvls.map((_, i) => 0.2 + ((idx * 17 + i * 29) % 75) / 100));
      if (idx < DICTATION_WORDS.length) {
        idx += 1;
        setDictationPreview(DICTATION_WORDS.slice(0, idx).join(" "));
      } else {
        stopDictation();
      }
    }, 340);
  };

  return (
    <div class="space-y-2">
      <WritingAssistant
        messages={messages()}
        suggestions={SUGGESTIONS}
        draft={draft()}
        streaming={streaming()}
        dictating={dictating()}
        dictationLevels={dictationLevels()}
        dictationPreview={dictationPreview()}
        labels={LABELS}
        onDraftChange={setDraft}
        onSend={(text) => startReply(text)}
        onStopStreaming={stopStream}
        onSelectSuggestion={(id) => {
          const hit = SUGGESTIONS.find((s) => s.id === id);
          if (hit) startReply(hit.prompt, hit.id);
        }}
        onToggleDictation={toggleDictation}
        onApplyReply={(id) => {
          const hit = messages().find((m) => m.id === id);
          if (hit) setNotice(`Inserted: "${hit.content.slice(0, 48)}..."`);
        }}
        onClear={() => {
          stopStream();
          setMessages([]);
          setNotice("");
        }}
      />
      <div class="min-h-5 text-ui-sm text-success-text">{notice()}</div>
    </div>
  );
}
