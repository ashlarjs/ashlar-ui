import { Button } from "@ashlar-ui/ui/components/button";
import { createSignal, onCleanup } from "solid-js";
import { VoiceSession } from "@ashlar-ui/ui/components/voice-session";

const BARS = 36;

const SCRIPT = [
  {
    id: "t1",
    speaker: "user" as const,
    words: ["Can", "you", "move", "Thursday", "review", "to", "Friday", "morning?"],
    stages: [
      { id: "vad", label: "VAD", ms: 110 },
      { id: "stt", label: "STT", ms: 105 },
      { id: "llm", label: "LLM", ms: 190 },
      { id: "tts", label: "TTS", ms: 115 },
    ],
  },
  {
    id: "t2",
    speaker: "agent" as const,
    words: ["Moved", "to", "Friday", "at", "10:00", "AM", "and", "notified", "four", "attendees."],
    stages: [
      { id: "vad", label: "VAD", ms: 110 },
      { id: "stt", label: "STT", ms: 105 },
      { id: "llm", label: "LLM", ms: 190 },
      { id: "tts", label: "TTS", ms: 115 },
    ],
  },
];

const LABELS = {
  title: "Voice Assistant Call",
  userVoice: "You",
  agentVoice: "Agent",
  pauseLabel: "Turn pause",
  latencyTitle: "Voice-to-voice latency",
  budgetLabel: "Budget",
  withinBudget: "under",
  overBudget: "over",
  mute: "Mute",
  unmute: "Unmute",
  endCall: "End call",
  restart: "Call again",
  statusLive: "Live",
  statusMuted: "Muted",
  statusEnded: "Ended",
  waveformAria: "Dual voice waveform showing user speech, pause gap, and agent response",
  msUnit: "ms",
};

export default function VoiceSessionDemo() {
  const [status, setStatus] = createSignal<"live" | "muted" | "ended">("live");
  const [elapsedSec, setElapsedSec] = createSignal(12);
  const [tick, setTick] = createSignal(0);
  const [spikeMode, setSpikeMode] = createSignal(false);

  const timer = setInterval(() => {
    if (status() === "ended") return;
    setTick((n) => (n + 1) % 30);
    if (tick() % 3 === 0) setElapsedSec((s) => s + 1);
  }, 320);
  onCleanup(() => clearInterval(timer));

  const phase = () => {
    const t = tick();
    if (t < 11) return "user" as const;
    if (t < 15) return "silence" as const;
    return "agent" as const;
  };

  const userWave = () =>
    Array.from({ length: BARS }, (_, i) => {
      if (i > 12 || status() === "muted") return 0.05;
      const active = i <= tick() ? 0.28 + ((i * 19 + tick() * 7) % 62) / 100 : 0.06;
      return Math.min(1, active);
    });

  const agentWave = () =>
    Array.from({ length: BARS }, (_, i) => {
      if (i < 17) return 0.05;
      const progress = tick() - 14;
      const active = i - 17 <= progress ? 0.25 + ((i * 23 + tick() * 11) % 65) / 100 : 0.06;
      return Math.min(1, active);
    });

  const latencyStages = () => {
    const base = SCRIPT[1]!.stages;
    return spikeMode()
      ? [
          { id: "vad", label: "VAD", ms: 145 },
          { id: "stt", label: "STT", ms: 160 },
          { id: "llm", label: "LLM", ms: 395 },
          { id: "tts", label: "TTS", ms: 180 },
        ]
      : base;
  };

  const pauseMs = () => latencyStages().reduce((s, item) => s + item.ms, 0);

  const transcript = () => {
    const t = tick();
    const uCount = Math.min(SCRIPT[0]!.words.length, Math.max(1, t + 1));
    const list: {
      id: string;
      speaker: "user" | "agent";
      words: string[];
      partial?: boolean;
      pauseBeforeMs?: number;
    }[] = [
      { id: "t1", speaker: "user", words: SCRIPT[0]!.words.slice(0, uCount), partial: t < 10 },
    ];
    if (t >= 15) {
      const aCount = Math.min(SCRIPT[1]!.words.length, Math.max(1, t - 14));
      list.push({
        id: "t2",
        speaker: "agent",
        words: SCRIPT[1]!.words.slice(0, aCount),
        partial: t < 25,
        pauseBeforeMs: pauseMs(),
      });
    }
    return list;
  };

  return (
    <div class="space-y-2">
      <VoiceSession
        status={status()}
        speaker={status() === "ended" ? "silence" : phase()}
        elapsedSec={elapsedSec()}
        userWave={userWave()}
        agentWave={agentWave()}
        pauseWindow={{ startIdx: 13, endIdx: 17, ms: pauseMs() }}
        transcript={transcript()}
        latencyBudgetMs={700}
        latencyStages={latencyStages()}
        labels={LABELS}
        onToggleMute={() => setStatus((s) => (s === "muted" ? "live" : "muted"))}
        onEndCall={() => setStatus("ended")}
        onRestart={() => {
          setStatus("live");
          setTick(0);
          setElapsedSec(0);
        }}
      />
      <div class="flex items-center justify-end">
        <Button
          size="sm"
          variant="outline"
          type="button"
          aria-pressed={spikeMode() ? "true" : "false"}
          onClick={() => setSpikeMode((v) => !v)}
        >
          {spikeMode() ? "Switch to normal latency" : "Simulate over-budget spike"}
        </Button>
      </div>
    </div>
  );
}
