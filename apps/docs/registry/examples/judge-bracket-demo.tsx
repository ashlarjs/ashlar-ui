import { createSignal } from "solid-js";
import {
  JudgeBracket,
  type BracketEntry,
  type BracketMatch,
} from "@ashlar-ui/ui/components/judge-bracket";

const ENTRIES: readonly BracketEntry[] = [
  {
    id: "a1",
    label: "Attempt A · Direct",
    meta: "temp 0.2 · 42 tokens",
    answer:
      "Cache DNS lookups for 60s and reuse HTTP/2 connections with a bounded pool of 16 sockets per host to cut tail latency without stale routes.",
  },
  {
    id: "a2",
    label: "Attempt B · Exhaustive",
    meta: "temp 0.7 · 61 tokens",
    answer:
      "You could rewrite the service in a lower-level language, move regions, add edge caching, and also tune TCP keep-alive intervals across every hop.",
  },
  {
    id: "a3",
    label: "Attempt C · Measured",
    meta: "temp 0.4 · 48 tokens",
    answer:
      "First profile p95 spans; if TLS handshakes dominate, enable connection pooling and session tickets, then validate with a 5-minute canary before widening.",
  },
  {
    id: "a4",
    label: "Attempt D · Brief",
    meta: "temp 0.9 · 21 tokens",
    answer: "Increase server replicas and add a Redis cache in front of your API endpoints.",
  },
];

const MATCHES: readonly BracketMatch[] = [
  {
    id: "sf1",
    round: 0,
    slot: 0,
    aId: "a1",
    bId: "a2",
    winnerId: "a1",
    scoreA: "8.7",
    scoreB: "6.1",
    reason:
      "Attempt A gives concrete, low-risk connection and DNS parameters instead of proposing an unfocused rewrite.",
    criteria: ["Actionable", "Scoped", "Low risk"],
  },
  {
    id: "sf2",
    round: 0,
    slot: 1,
    aId: "a3",
    bId: "a4",
    winnerId: "a3",
    scoreA: "9.1",
    scoreB: "5.8",
    reason:
      "Attempt C diagnoses the bottleneck before changing architecture and includes a bounded canary check.",
    criteria: ["Evidence-first", "Safe rollout"],
  },
  {
    id: "final",
    round: 1,
    slot: 0,
    aId: "a1",
    bId: "a3",
    winnerId: "a3",
    scoreA: "8.6",
    scoreB: "9.3",
    reason:
      "Both are practical, but Attempt C verifies the root cause with span profiling before tuning pools and defines clear rollback verification.",
    criteria: ["Root-cause discipline", "Verification plan", "Clarity"],
  },
];

export default function JudgeBracketDemo() {
  const [selectedMatchId, setSelectedMatchId] = createSignal<string | null>("final");

  return (
    <div class="w-full min-w-0 max-w-4xl mx-auto p-4">
      <JudgeBracket
        entries={ENTRIES}
        matches={MATCHES}
        selectedMatchId={selectedMatchId()}
        labels={{
          title: "Pairwise judge bracket",
          bracketAriaLabel: "Tournament matches",
          roundNames: ["Semifinals", "Final"],
          champion: "Selected answer",
          winner: "Advances",
          eliminated: "Eliminated",
          whyHeading: "Judge rationale",
          openMatchHint: "Select any match to compare both answers side by side.",
          closeDetail: "Close",
          emptyBracket: "No judge matches available.",
        }}
        onSelectMatch={setSelectedMatchId}
      />
    </div>
  );
}
