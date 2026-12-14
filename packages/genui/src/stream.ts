/*
 * Streaming adapters and SolidJS 2 `useGenUIStream()` hook for OpenAI SSE, Anthropic SSE,
 * Vercel AI SDK data/UI streams, plain-text HTTP streams, and AsyncIterable<string>.
 */
import { createSignal, onCleanup } from "solid-js";

export type StreamProtocol = "auto" | "text" | "sse" | "ai-sdk";

export type StreamSource =
  | Response
  | ReadableStream<Uint8Array | string>
  | AsyncIterable<string>;

/**
 * Extract a text delta from a single SSE / Vercel AI SDK protocol line.
 * Returns `null` when the line is a control/keepalive frame (`[DONE]`, `event:`, etc.).
 */
export function extractStreamDelta(line: string, protocol: StreamProtocol = "auto"): string | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  // Vercel AI SDK v1 Data Stream Protocol: `0:"chunk"`
  if ((protocol === "auto" || protocol === "ai-sdk") && /^0:"/.test(trimmed)) {
    try {
      const parsed = JSON.parse(trimmed.slice(2));
      return typeof parsed === "string" ? parsed : null;
    } catch {
      return null;
    }
  }

  // SSE data frame: `data: ...`
  if (trimmed.startsWith("data:")) {
    const payload = trimmed.slice(5).trim();
    if (!payload || payload === "[DONE]") return null;
    try {
      const json = JSON.parse(payload) as Record<string, unknown>;
      // OpenAI Chat Completions: { choices: [{ delta: { content: "..." } }] }
      const choices = json.choices as Array<{ delta?: { content?: unknown }; text?: unknown }> | undefined;
      if (Array.isArray(choices) && choices.length > 0) {
        const content = choices[0]?.delta?.content ?? choices[0]?.text;
        return typeof content === "string" ? content : null;
      }
      // Anthropic Messages SSE: { type: "content_block_delta", delta: { type: "text_delta", text: "..." } }
      if (json.type === "content_block_delta") {
        const delta = json.delta as { text?: unknown } | undefined;
        return typeof delta?.text === "string" ? delta.text : null;
      }
      // OpenAI Responses API & Vercel AI SDK UI stream: { type: "*text*delta*", delta: "..." }
      if (typeof json.delta === "string") return json.delta;
      if (typeof json.textDelta === "string") return json.textDelta;
      if (typeof json.text === "string" && json.type !== "message_start") return json.text;
      return null;
    } catch {
      // Plain text SSE data payload
      return payload;
    }
  }

  // Ignore SSE metadata lines (`event:`, `id:`, `retry:`, comments `:`)
  if (/^(?:event|id|retry):/.test(trimmed) || trimmed.startsWith(":")) {
    return null;
  }

  // Vercel AI SDK non-text channel lines (`e:{...}`, `d:{...}`, `f:{...}`, `8:[...]`, `9:{...}`)
  if ((protocol === "ai-sdk" || protocol === "auto") && /^[a-z0-9]:[\[{"]/i.test(trimmed)) {
    return null;
  }

  return null;
}

function isReadableStream(source: StreamSource): source is ReadableStream<Uint8Array | string> {
  return typeof (source as ReadableStream).getReader === "function";
}

function isResponse(source: StreamSource): source is Response {
  return typeof Response !== "undefined" && source instanceof Response;
}

function isStructuredChunk(sample: string): boolean {
  return (
    sample.startsWith("data:") ||
    sample.startsWith("event:") ||
    /^0:"/.test(sample) ||
    /^f:\{/.test(sample)
  );
}

/**
 * Consume a `Response`, `ReadableStream`, or `AsyncIterable<string>` and emit incremental
 * text deltas via `onDelta`. Automatically detects OpenAI/Anthropic SSE, Vercel AI SDK, and
 * plain text streams.
 */
export async function readGenUIStream(
  source: StreamSource,
  onDelta: (delta: string) => void,
  options?: { protocol?: StreamProtocol; signal?: AbortSignal },
): Promise<string> {
  const signal = options?.signal;
  let protocol: StreamProtocol = options?.protocol ?? "auto";
  let stream: ReadableStream<Uint8Array | string> | AsyncIterable<string>;

  if (isResponse(source)) {
    if (!source.ok) {
      throw new Error(`Stream request failed (${source.status} ${source.statusText})`);
    }
    const ct = source.headers.get("content-type") ?? "";
    if (protocol === "auto" && ct.includes("text/event-stream")) protocol = "sse";
    if (!source.body) return "";
    stream = source.body;
  } else {
    stream = source;
  }

  let full = "";
  const emit = (chunk: string) => {
    if (!chunk) return;
    full += chunk;
    onDelta(chunk);
  };

  // AsyncIterable<string> (e.g. Vercel AI SDK `result.textStream`)
  if (!isReadableStream(stream)) {
    for await (const chunk of stream) {
      if (signal?.aborted) break;
      if (typeof chunk === "string") emit(chunk);
    }
    return full;
  }

  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let mode: "undecided" | "text" | "lined" =
    protocol === "text" ? "text" : protocol === "sse" || protocol === "ai-sdk" ? "lined" : "undecided";
  let lineBuffer = "";

  const flushLines = (final: boolean) => {
    const parts = lineBuffer.split(/\r?\n/);
    lineBuffer = final ? "" : (parts.pop() ?? "");
    for (const part of parts) {
      const delta = extractStreamDelta(part, protocol);
      if (delta) emit(delta);
    }
  };

  try {
    while (true) {
      if (signal?.aborted) {
        await reader.cancel().catch(() => {});
        break;
      }
      const { value, done } = await reader.read();
      if (done) break;
      const chunk =
        typeof value === "string"
          ? value
          : decoder.decode(value, { stream: true });
      if (!chunk) continue;

      if (mode === "undecided") {
        lineBuffer += chunk;
        const trimmed = lineBuffer.trimStart();
        if (!trimmed) continue;
        if (isStructuredChunk(trimmed)) {
          mode = "lined";
          flushLines(false);
        } else if (lineBuffer.includes("\n") || lineBuffer.length > 24) {
          mode = "text";
          emit(lineBuffer);
          lineBuffer = "";
        }
      } else if (mode === "text") {
        emit(chunk);
      } else {
        lineBuffer += chunk;
        flushLines(false);
      }
    }

    const tail = decoder.decode();
    if (tail) {
      if (mode === "text") emit(tail);
      else lineBuffer += tail;
    }

    if (mode === "undecided" && lineBuffer) {
      const trimmed = lineBuffer.trimStart();
      if (isStructuredChunk(trimmed)) flushLines(true);
      else emit(lineBuffer);
    } else if (mode === "lined" && lineBuffer) {
      flushLines(true);
    }
  } finally {
    reader.releaseLock();
  }

  return full;
}

export type UseGenUIStreamOptions = {
  /** Override stream protocol auto-detection (`"auto"` handles SSE, Vercel AI SDK, and plain text). */
  protocol?: StreamProtocol;
  /** Called with the accumulated text once the stream completes without abort/error. */
  onFinish?: (text: string) => void;
  /** Called if fetching or reading the stream fails. */
  onError?: (error: Error) => void;
};

export type GenUIStreamController = {
  /** Reactive accumulated response text. */
  text: () => string;
  /** True while a stream is in flight. */
  isStreaming: () => boolean;
  /** Last stream error, if any. */
  error: () => Error | null;
  /** Fetch a streaming endpoint (OpenAI/Anthropic SSE, Vercel AI SDK, or plain text). */
  start: (input: RequestInfo | URL, init?: RequestInit) => Promise<string>;
  /** Consume an existing `Response`, `ReadableStream`, or `AsyncIterable<string>`. */
  consume: (source: StreamSource) => Promise<string>;
  /** Append a text chunk manually. */
  append: (chunk: string) => void;
  /** Replace the current text buffer. */
  setText: (next: string) => void;
  /** Abort any active stream. */
  stop: () => void;
  /** Abort and clear text + error state. */
  reset: () => void;
};

/**
 * SolidJS 2 reactive hook for streaming LLM responses straight into `<GenUIRenderer>` or `<GenUIMessage>`.
 */
export function useGenUIStream(options?: UseGenUIStreamOptions): GenUIStreamController {
  const [text, setText] = createSignal("");
  const [isStreaming, setIsStreaming] = createSignal(false);
  const [error, setError] = createSignal<Error | null>(null);
  let controller: AbortController | null = null;
  let runId = 0;

  const abortOnly = () => {
    runId++;
    if (controller) {
      controller.abort();
      controller = null;
    }
  };

  const stop = () => {
    abortOnly();
    setIsStreaming(false);
  };

  onCleanup(abortOnly);

  const consume = async (source: StreamSource): Promise<string> => {
    stop();
    const id = ++runId;
    const ac = new AbortController();
    controller = ac;
    setText("");
    setError(null);
    setIsStreaming(true);

    try {
      const final = await readGenUIStream(
        source,
        (delta) => {
          if (id !== runId) return;
          setText((prev) => prev + delta);
        },
        { protocol: options?.protocol, signal: ac.signal },
      );
      if (id === runId) {
        setIsStreaming(false);
        controller = null;
        if (!ac.signal.aborted) options?.onFinish?.(final);
      }
      return final;
    } catch (err) {
      if (id === runId) {
        setIsStreaming(false);
        controller = null;
        if (!ac.signal.aborted) {
          const e = err instanceof Error ? err : new Error(String(err));
          setError(e);
          options?.onError?.(e);
        }
      }
      return text();
    }
  };

  const start = async (input: RequestInfo | URL, init?: RequestInit): Promise<string> => {
    stop();
    const id = ++runId;
    const ac = new AbortController();
    controller = ac;
    setText("");
    setError(null);
    setIsStreaming(true);

    try {
      const response = await fetch(input, { ...init, signal: ac.signal });
      if (id !== runId) return "";
      const final = await readGenUIStream(
        response,
        (delta) => {
          if (id !== runId) return;
          setText((prev) => prev + delta);
        },
        { protocol: options?.protocol, signal: ac.signal },
      );
      if (id === runId) {
        setIsStreaming(false);
        controller = null;
        if (!ac.signal.aborted) options?.onFinish?.(final);
      }
      return final;
    } catch (err) {
      if (id === runId) {
        setIsStreaming(false);
        controller = null;
        if (!ac.signal.aborted) {
          const e = err instanceof Error ? err : new Error(String(err));
          setError(e);
          options?.onError?.(e);
        }
      }
      return text();
    }
  };

  const append = (chunk: string) => setText((prev) => prev + chunk);

  const reset = () => {
    stop();
    setText("");
    setError(null);
  };

  return { text, isStreaming, error, start, consume, append, setText, stop, reset };
}
