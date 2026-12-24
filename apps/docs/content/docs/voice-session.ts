import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Inspect a voice session with waveforms, transcripts and playback controls."],
  usage: {
    imports: 'import { VoiceSession } from "@/components/ui/voice-session"',
    code: "<VoiceSession status={status} speaker={speaker} elapsedSec={elapsedSec} userWave={userWave} agentWave={agentWave} pauseWindow={pauseWindow} transcript={transcript} latencyBudgetMs={latencyBudgetMs} latencyStages={latencyStages} onToggleMute={onToggleMute} onEndCall={onEndCall} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "VoiceSession",
      props: [
        {
          name: "status",
          type: '"live" | "muted" | "ended"',
          required: true,
        },
        {
          name: "speaker",
          type: '"user" | "agent" | "silence"',
          required: true,
        },
        {
          name: "elapsedSec",
          type: "number",
          required: true,
        },
        {
          name: "userWave",
          type: "readonly number[]",
          required: true,
        },
        {
          name: "agentWave",
          type: "readonly number[]",
          required: true,
        },
        {
          name: "pauseWindow",
          type: "{ startIdx: number; endIdx: number; ms: number }",
          required: true,
        },
        {
          name: "transcript",
          type: 'readonly { id: string; speaker: "user" | "agent"; words: readonly string[]; partial?: boolean; pauseBeforeMs?: number; }[]',
          required: true,
        },
        {
          name: "latencyBudgetMs",
          type: "number",
          required: true,
        },
        {
          name: "latencyStages",
          type: "readonly { id: string; label: string; ms: number }[]",
          required: true,
        },
        {
          name: "onToggleMute",
          type: "() => void",
          required: true,
        },
        {
          name: "onEndCall",
          type: "() => void",
          required: true,
        },
        {
          name: "onRestart",
          type: "() => void",
        },
        {
          name: "labels",
          type: "{ title: string; userVoice: string; agentVoice: string; pauseLabel: string; latencyTitle: string; budgetLabel: string; withinBudget: string; overBudget: string; mute: string; unmute: string; endCall: string; restart: string; statusLive: string; statusMuted: string; statusEnded: string; waveformAria: string; msUnit: string; }",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
  ],
} satisfies ComponentDoc;
