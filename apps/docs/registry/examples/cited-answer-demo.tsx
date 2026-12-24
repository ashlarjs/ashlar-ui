import { createSignal } from "solid-js";
import {
  CitedAnswer,
  type CitedPassage,
  type CitedSentence,
} from "@ashlar-ui/ui/components/cited-answer";

const SENTENCES: readonly CitedSentence[] = [
  {
    id: "s1",
    text: "Automated failover shifted read traffic out of ap-east-1 within 14 seconds of packet loss crossing the 2% threshold.",
    citationIds: ["c1"],
  },
  {
    id: "s2",
    text: "No customer writes were dropped because the primary ledger stayed pinned to ap-southeast-1 with synchronous quorum replication.",
    citationIds: ["c1", "c2"],
  },
  {
    id: "s3",
    text: "Post-incident review scheduled an automated chaos drill for January to verify cold-start replica promotion under 20 seconds.",
    citationIds: ["c3"],
  },
];

const CITATIONS: readonly CitedPassage[] = [
  {
    id: "c1",
    number: 1,
    sourceTitle: "Incident #418 Timeline",
    sourceMeta: "Section 2 · Failover Telemetry",
    passage:
      "At 09:14:02 UTC packet loss in ap-east-1 crossed the 2% threshold. Automated failover drained read pools to Tokyo within 14 seconds while the primary ledger remained healthy in ap-southeast-1.",
    matchedTerms: [
      "packet loss",
      "2% threshold",
      "Automated failover",
      "14 seconds",
      "ap-east-1",
      "primary ledger",
      "ap-southeast-1",
    ],
  },
  {
    id: "c2",
    number: 2,
    sourceTitle: "Ledger Durability Runbook",
    sourceMeta: "Rev 4.2 · Write Guarantees",
    passage:
      "Write transactions commit only after synchronous quorum replication completes across three zones, ensuring zero dropped customer writes during regional read failovers.",
    matchedTerms: ["synchronous quorum replication", "customer writes"],
  },
  {
    id: "c3",
    number: 3,
    sourceTitle: "Reliability Action Tracker",
    sourceMeta: "Item REL-209 · Owner: Platform",
    passage:
      "Action REL-209: Run an automated chaos drill in January targeting cold-start replica promotion in under 20 seconds without manual operator intervention.",
    matchedTerms: [
      "automated chaos drill",
      "January",
      "cold-start replica promotion",
      "20 seconds",
    ],
  },
];

export default function CitedAnswerDemo() {
  const [expandedId, setExpandedId] = createSignal<string | null>("c1");

  return (
    <div class="w-full min-w-0 mx-auto max-w-4xl p-4">
      <CitedAnswer
        sentences={SENTENCES}
        citations={CITATIONS}
        expandedId={expandedId()}
        onExpandedChange={setExpandedId}
        labels={{
          answerHeading: "Grounded answer",
          sourcesHeading: "Linked sources",
          expandHint: "Point to highlight, click to unfold quote",
          matchedWordsLabel: "matching phrases marked",
          collapse: "Hide",
          expand: "Quote",
          citationAriaPrefix: "Citation",
        }}
      />
    </div>
  );
}
