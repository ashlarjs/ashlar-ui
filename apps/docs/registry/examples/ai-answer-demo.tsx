import { createMemo, createSignal, onCleanup } from "solid-js";
import {
  AiAnswer,
  type AiAnswerBlock,
  type AiAnswerFollowUp,
  type AiAnswerSource,
} from "@ashlar-ui/ui/components/ai-answer";

interface Topic {
  blocks: readonly AiAnswerBlock[];
  sources: readonly AiAnswerSource[];
  followUps: readonly AiAnswerFollowUp[];
}

const TOPICS: Record<string, Topic> = {
  main: {
    blocks: [
      {
        id: "b1",
        runs: [
          {
            kind: "text",
            text: "Edge caching reduced median API latency from 184 ms to 62 ms across Asia-Pacific regions after switching to stale-while-revalidate headers",
          },
          { kind: "citation", sourceId: "s1" },
          {
            kind: "text",
            text: ". Cache hit ratio stabilized at 91.4% during peak weekday traffic",
          },
          { kind: "citation", sourceId: "s2" },
          { kind: "text", text: "." },
        ],
      },
      {
        id: "b2",
        runs: [
          {
            kind: "text",
            text: "Write endpoints bypass the edge layer using short-lived session tokens so stale inventory reads cannot occur during checkout",
          },
          { kind: "citation", sourceId: "s3" },
          { kind: "text", text: "." },
        ],
      },
    ],
    sources: [
      {
        id: "s1",
        index: 1,
        title: "Q4 Edge Cache Rollout Postmortem",
        domain: "eng.example.internal",
        publishedAt: "2026-11-18",
        excerpt:
          "Enabling stale-while-revalidate=60 on catalog reads lowered APAC p50 latency from 184 ms to 62 ms with zero 5xx regressions.",
        href: "https://example.com/edge-rollout",
      },
      {
        id: "s2",
        index: 2,
        title: "CDN Telemetry Weekly Digest",
        domain: "metrics.example.internal",
        publishedAt: "2026-12-04",
        excerpt:
          "Peak weekday cache hit ratio held steady at 91.4% across 42M requests after key normalization removed tracking params.",
      },
      {
        id: "s3",
        index: 3,
        title: "Checkout Consistency Architecture",
        domain: "docs.example.internal",
        publishedAt: "2026-10-29",
        excerpt:
          "All POST/PATCH checkout mutations bypass edge caches via signed session bypass cookies to preserve read-your-writes guarantees.",
      },
    ],
    followUps: [
      { id: "invalidation", label: "How are cache purges triggered on price updates?" },
      { id: "cost", label: "What changed in origin egress spend?" },
    ],
  },
  invalidation: {
    blocks: [
      {
        id: "i1",
        runs: [
          {
            kind: "text",
            text: "Price updates emit a surrogate-key purge event from the catalog service, clearing affected SKU pages globally in under 350 ms",
          },
          { kind: "citation", sourceId: "s4" },
          {
            kind: "text",
            text: ". Bulk imports batch keys in groups of 500 to stay within edge API rate limits",
          },
          { kind: "citation", sourceId: "s5" },
          { kind: "text", text: "." },
        ],
      },
    ],
    sources: [
      {
        id: "s4",
        index: 1,
        title: "Surrogate Key Invalidation Spec",
        domain: "docs.example.internal",
        publishedAt: "2026-11-02",
        excerpt:
          "Catalog mutations publish product:<sku> surrogate keys to the purge worker; global p95 purge propagation measured 310 ms.",
      },
      {
        id: "s5",
        index: 2,
        title: "Bulk Import Guardrails",
        domain: "eng.example.internal",
        publishedAt: "2026-11-21",
        excerpt:
          "Purge worker coalesces bursts into 500-key batches every 2 seconds to avoid triggering edge rate limits.",
      },
    ],
    followUps: [{ id: "main", label: "Back to latency overview" }],
  },
  cost: {
    blocks: [
      {
        id: "c1",
        runs: [
          {
            kind: "text",
            text: "Origin egress dropped 64% month-over-month, saving $4,120 in November transfer fees while edge request spend rose by $480",
          },
          { kind: "citation", sourceId: "s6" },
          { kind: "text", text: "." },
        ],
      },
    ],
    sources: [
      {
        id: "s6",
        index: 1,
        title: "November Cloud FinOps Summary",
        domain: "finops.example.internal",
        publishedAt: "2026-12-01",
        excerpt:
          "Origin egress fell from 68 TB to 24.5 TB (-64%), cutting $4,120 from transfer charges against $480 in incremental edge fees.",
      },
    ],
    followUps: [{ id: "main", label: "Back to latency overview" }],
  },
};

function sliceBlocks(blocks: readonly AiAnswerBlock[], limit: number): readonly AiAnswerBlock[] {
  let left = limit;
  const out: AiAnswerBlock[] = [];
  for (const b of blocks) {
    if (left <= 0) break;
    const runs = [];
    for (const r of b.runs) {
      if (left <= 0) break;
      if (r.kind === "text") {
        runs.push({ kind: "text" as const, text: r.text.slice(0, left) });
        left -= r.text.length;
      } else {
        runs.push(r);
      }
    }
    out.push({ id: b.id, runs });
  }
  return out;
}

export default function AiAnswerDemo() {
  const [topicKey, setTopicKey] = createSignal<string>("main");
  const [streaming, setStreaming] = createSignal(false);
  const [revealed, setRevealed] = createSignal(Number.POSITIVE_INFINITY);
  const [copied, setCopied] = createSignal(false);
  const [feedback, setFeedback] = createSignal<"up" | "down" | null>(null);
  let streamTimer: ReturnType<typeof setInterval> | undefined;
  let copyTimer: ReturnType<typeof setTimeout> | undefined;

  const clearTimers = () => {
    if (streamTimer) clearInterval(streamTimer);
    if (copyTimer) clearTimeout(copyTimer);
  };
  onCleanup(clearTimers);

  const topic = createMemo(() => TOPICS[topicKey()] ?? TOPICS.main);
  const totalChars = createMemo(() =>
    topic().blocks.reduce(
      (acc, b) => acc + b.runs.reduce((n, r) => n + (r.kind === "text" ? r.text.length : 0), 0),
      0,
    ),
  );
  const visibleBlocks = createMemo(() => sliceBlocks(topic().blocks, revealed()));

  const startStream = (nextKey: string) => {
    if (streamTimer) clearInterval(streamTimer);
    setTopicKey(nextKey);
    setFeedback(null);
    setCopied(false);
    setRevealed(16);
    setStreaming(true);
    streamTimer = setInterval(() => {
      setRevealed((prev) => {
        const next = prev + 22;
        if (next >= totalChars()) {
          if (streamTimer) clearInterval(streamTimer);
          setStreaming(false);
          return Number.POSITIVE_INFINITY;
        }
        return next;
      });
    }, 45);
  };

  const handleCopy = () => {
    const plain = topic()
      .blocks.map((b) => b.runs.map((r) => (r.kind === "text" ? r.text : "")).join(""))
      .join("\n\n");
    try {
      void navigator.clipboard?.writeText(plain);
    } catch {
      // Ignore unavailable clipboard permissions in sandboxed demos
    }
    setCopied(true);
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div class="w-full min-w-0 mx-auto max-w-2xl p-4">
      <AiAnswer
        blocks={visibleBlocks()}
        sources={topic().sources}
        followUps={topic().followUps}
        streaming={streaming()}
        copied={copied()}
        feedback={feedback()}
        labels={{
          streaming: "Streaming response",
          sourcesHeading: "Sources",
          copy: "Copy",
          copied: "Copied",
          regenerate: "Regenerate",
          helpful: "Helpful",
          notHelpful: "Not helpful",
          followUpsHeading: "Follow-ups",
          closePreview: "Close",
          openSource: "Open source",
          citationPrefix: "Citation",
        }}
        onCopy={handleCopy}
        onRegenerate={() => startStream(topicKey())}
        onFeedback={setFeedback}
        onFollowUp={(item) => startStream(item.id)}
      />
    </div>
  );
}
