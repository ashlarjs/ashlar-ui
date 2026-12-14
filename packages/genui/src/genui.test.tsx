import { describe, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
import { render } from "@solidjs/web";
import {
  ashlarLibrary,
  createLibrary,
  defineComponent,
  extractStreamDelta,
  GenUIChat,
  GenUIMessage,
  GenUIRenderer,
  isElementNode,
  isPendingNode,
  parseOpenUI,
  readGenUIStream,
  s,
  splitGenUIBlocks,
  useGenUIStream,
  validateSchema,
  type GenUIAction,
  type GenUIChatMessage,
} from "./index";

function mount(ui: () => unknown) {
  const container = document.createElement("div");
  document.body.append(container);
  const dispose = render(ui as () => never, container);
  return {
    container,
    cleanup() {
      dispose();
      container.remove();
    },
  };
}

const tick = () => new Promise<void>((r) => queueMicrotask(r));

describe("schema layer", () => {
  it("validates primitives, defaults, enums, arrays, and objects", () => {
    const schema = s.object({
      title: s.string(),
      count: s.number().default(3),
      tone: s.enum(["info", "warning"]).optional(),
      tags: s.array(s.string()).optional(),
    });
    const ok = validateSchema(schema, { title: "Orders", tags: ["live", "q1"] });
    expect(ok).toEqual({ ok: true, value: { title: "Orders", count: 3, tags: ["live", "q1"] } });

    const bad = validateSchema(schema, { count: 2 });
    expect(bad.ok).toBe(false);
  });

  it("interoperates with duck-typed Zod schemas", () => {
    const zodLike = {
      description: "Positive score",
      _def: { typeName: "ZodNumber" },
      safeParse(v: unknown) {
        return typeof v === "number" && v > 0
          ? { success: true as const, data: v }
          : { success: false as const, error: { message: "Must be > 0" } };
      },
    };
    expect(validateSchema(zodLike, 42)).toEqual({ ok: true, value: 42 });
    expect(validateSchema(zodLike, -1).ok).toBe(false);
  });
});

describe("OpenUI Lang parser", () => {
  const sample = `
// Dashboard example
root = Stack([header, kpis, tbl])
header = Heading("Q1 Revenue", 2, "Live report")
kpis = Grid([mrr, nrr], 2)
mrr = Metric("MRR", "$48.2K", "+14.2%", "up")
nrr = Metric(label: "NRR", value: "118%", trend: "up")
tbl = Table(["Region", "ARR"], [["US", 32000], ["EU", 16200]])
`;

  it("parses forward references, positional args, and named args", () => {
    const res = parseOpenUI(sample, ashlarLibrary);
    expect(res.format).toBe("openui");
    expect(res.errors).toEqual([]);
    expect(res.unresolved).toEqual([]);
    expect(res.root?.type).toBe("Stack");

    const children = res.root?.props.children as unknown[];
    expect(children).toHaveLength(3);
    expect(isElementNode(children[0]) && children[0].type).toBe("Heading");
    expect(isElementNode(children[1]) && children[1].type).toBe("Grid");
    expect(isElementNode(children[2]) && children[2].type).toBe("Table");
  });

  it("unwraps markdown code fences cleanly", () => {
    const fenced = "```openui\nroot = Heading(\"Hello\", 2)\n```";
    const res = parseOpenUI(fenced, ashlarLibrary);
    expect(res.root?.type).toBe("Heading");
    expect(res.root?.props.text).toBe("Hello");
  });

  it("never throws on any streaming character prefix and emits pending refs", () => {
    for (let i = 0; i <= sample.length; i += 3) {
      const chunk = sample.slice(0, i);
      const res = parseOpenUI(chunk, ashlarLibrary);
      expect(res).toBeDefined();
    }

    const partial = "root = Stack([header, chart])\nheader = Heading(\"Revenue\", 2)";
    const res = parseOpenUI(partial, ashlarLibrary);
    expect(res.root?.type).toBe("Stack");
    expect(res.unresolved).toContain("chart");
    const kids = res.root?.props.children as unknown[];
    expect(isElementNode(kids[0])).toBe(true);
    expect(isPendingNode(kids[1]) && kids[1].id).toBe("chart");
  });

  it("guards against cyclic references and unknown components", () => {
    const cyclic = "root = Stack([root])";
    const r1 = parseOpenUI(cyclic, ashlarLibrary);
    expect(r1.errors.some((e) => e.message.includes("Cyclic"))).toBe(true);

    const unknown = 'root = ScriptTag("alert(1)")';
    const r2 = parseOpenUI(unknown, ashlarLibrary);
    expect(r2.root).toBeNull();
    expect(r2.errors.some((e) => e.message.includes('Unknown component "ScriptTag"'))).toBe(true);
  });

  it("falls back to JSON tree format including incomplete streaming JSON", () => {
    const json = JSON.stringify({
      type: "Stack",
      props: {
        children: [
          { type: "Heading", props: { text: "From JSON", level: 2 } },
          { type: "Badge", props: { label: "Live", variant: "success" } },
        ],
      },
    });
    const res = parseOpenUI(json, ashlarLibrary);
    expect(res.format).toBe("json");
    expect(res.root?.type).toBe("Stack");
    const kids = res.root?.props.children as unknown[];
    expect(kids).toHaveLength(2);

    const streamingJson = '{"type":"Heading","props":{"text":"Partial';
    const rPartial = parseOpenUI(streamingJson, ashlarLibrary);
    expect(rPartial.root?.type).toBe("Heading");
    expect(rPartial.root?.props.text).toBe("Partial");
  });
});

describe("library prompt & extend", () => {
  it("compiles a prompt listing OpenUI Lang syntax, root, and components", () => {
    const prompt = ashlarLibrary.prompt({ additionalRules: ["Prefer concise labels."] });
    expect(prompt).toContain("OpenUI Lang");
    expect(prompt).toContain("root = Stack");
    expect(prompt).toContain("BarChart(");
    expect(prompt).toContain("Prefer concise labels.");
  });

  it("extends a library with custom domain components", () => {
    const Ticker = defineComponent({
      name: "Ticker",
      description: "Live stock price badge",
      props: s.object({ symbol: s.string(), price: s.number() }),
      component: ({ props }) => <span data-ticker={props.symbol}>{props.symbol}: ${props.price}</span>,
    });
    const extended = ashlarLibrary.extend([Ticker]);
    expect(extended.get("Ticker")).toBeDefined();
    expect(extended.get("Card")).toBeDefined();
    expect(ashlarLibrary.get("Ticker")).toBeUndefined();
  });
});

describe("GenUIRenderer (Solid 2)", () => {
  it("renders streaming placeholders and upgrades to live components", async () => {
    const [text, setText] = createSignal('root = Stack([header, kpi])\nheader = Heading("Ops", 2)');
    const [streaming, setStreaming] = createSignal(true);

    const view = mount(() => (
      <GenUIRenderer library={ashlarLibrary} response={text()} isStreaming={streaming()} />
    ));

    try {
      expect(view.container.textContent).toContain("Ops");
      expect(view.container.querySelector('[data-slot="genui-pending"][data-symbol="kpi"]')).not.toBeNull();

      setText(
        'root = Stack([header, kpi])\nheader = Heading("Ops", 2)\nkpi = Metric("Uptime", "99.98%", "+0.02%", "up")',
      );
      setStreaming(false);
      await tick();

      expect(view.container.querySelector('[data-slot="genui-pending"]')).toBeNull();
      expect(view.container.textContent).toContain("99.98%");
    } finally {
      view.cleanup();
    }
  });

  it("dispatches host actions from generated buttons and forms", async () => {
    const onAction = vi.fn<(a: GenUIAction) => void>();
    const response = `
root = Stack([frm, btn])
frm = Form("onboarding", [nameField, planField], "Create Workspace", "workspace:create")
nameField = TextField("workspace", "Workspace name", "Acme", "Acme")
planField = SelectField("plan", "Plan", ["Starter", "Pro"], "Pro")
btn = Button("Export", "export:csv", "outline", { format: "csv" })
`;

    const view = mount(() => (
      <GenUIRenderer library={ashlarLibrary} response={response} onAction={onAction} />
    ));

    try {
      const input = view.container.querySelector<HTMLInputElement>('input[name="workspace"]');
      expect(input).not.toBeNull();
      input!.value = "Ashlar Labs";
      input!.dispatchEvent(new Event("input", { bubbles: true }));
      await tick();

      const submitBtn = [...view.container.querySelectorAll("button")].find(
        (b) => b.textContent?.trim() === "Create Workspace",
      );
      submitBtn!.click();
      await tick();

      expect(onAction).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "workspace:create",
          payload: expect.objectContaining({
            formId: "onboarding",
            values: expect.objectContaining({ workspace: "Ashlar Labs" }),
          }),
        }),
      );

      const exportBtn = [...view.container.querySelectorAll("button")].find(
        (b) => b.textContent?.trim() === "Export",
      );
      exportBtn!.click();
      await tick();

      expect(onAction).toHaveBeenLastCalledWith(
        expect.objectContaining({
          type: "export:csv",
          label: "Export",
          payload: { format: "csv" },
        }),
      );
    } finally {
      view.cleanup();
    }
  });

  it("isolates a failing node inside ErrorBoundary without crashing siblings", () => {
    const Boom = defineComponent({
      name: "Boom",
      description: "Throws during render",
      props: s.object({}),
      component: () => {
        throw new Error("boom-test");
      },
    });
    const lib = createLibrary({
      root: "Stack",
      components: [ashlarLibrary.get("Stack")!, ashlarLibrary.get("Text")!, Boom],
    });
    const view = mount(() => (
      <GenUIRenderer library={lib} response={'root = Stack([Boom(), Text("Still alive")])'} />
    ));
    try {
      expect(view.container.textContent).toContain("Still alive");
      expect(view.container.querySelector('[data-slot="genui-node-error"]')?.textContent).toContain("boom-test");
    } finally {
      view.cleanup();
    }
  });
});

describe("mixed prose + OpenUI splitter", () => {
  it("splits prose and fenced openui blocks while preserving normal code fences", () => {
    const content = [
      "Here is the summary:",
      "",
      "```openui",
      'root = Metric("MRR", "$48K")',
      "```",
      "",
      "Example snippet:",
      "",
      "```ts",
      "const x = 1;",
      "```",
      "",
      "```openui",
      'root = Badge("Streaming',
    ].join("\n");

    const blocks = splitGenUIBlocks(content, ashlarLibrary);
    expect(blocks.map((b) => b.kind)).toEqual(["text", "ui", "text", "ui"]);
    expect(blocks[1]?.kind === "ui" && blocks[1].complete).toBe(true);
    expect(blocks[2]?.kind === "text" && blocks[2].text).toContain("const x = 1;");
    expect(blocks[3]?.kind === "ui" && blocks[3].complete).toBe(false);
  });

  it("treats unfenced pure OpenUI Lang as a single ui block", () => {
    const blocks = splitGenUIBlocks('root = Heading("Hello", 2)', ashlarLibrary);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]?.kind).toBe("ui");
  });
});

describe("stream adapters & useGenUIStream", () => {
  it("decodes OpenAI SSE, Anthropic SSE, and Vercel AI SDK data streams", () => {
    expect(extractStreamDelta('data: {"choices":[{"delta":{"content":"root = "}}]}')).toBe("root = ");
    expect(
      extractStreamDelta('data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Stack([])"}}'),
    ).toBe("Stack([])");
    expect(extractStreamDelta('0:"Metric(\\"MRR\\", \\"$48K\\")\\n"')).toBe('Metric("MRR", "$48K")\n');
    expect(extractStreamDelta("data: [DONE]")).toBeNull();
  });

  it("reads ReadableStream SSE and AsyncIterable<string> streams", async () => {
    const enc = new TextEncoder();
    const sse = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(enc.encode('data: {"choices":[{"delta":{"content":"root = "}}]}\n\n'));
        c.enqueue(enc.encode('data: {"choices":[{"delta":{"content":"Heading(\\"Hi\\")"}}]}\n\n'));
        c.enqueue(enc.encode("data: [DONE]\n\n"));
        c.close();
      },
    });
    const deltas: string[] = [];
    const full = await readGenUIStream(sse, (d) => deltas.push(d));
    expect(full).toBe('root = Heading("Hi")');
    expect(deltas).toEqual(["root = ", 'Heading("Hi")']);

    async function* gen() {
      yield "Hello ";
      yield "world";
    }
    const text = await readGenUIStream(gen(), () => {});
    expect(text).toBe("Hello world");
  });

  it("updates reactive state via useGenUIStream and supports stop()", async () => {
    let ctrl!: ReturnType<typeof useGenUIStream>;
    const view = mount(() => {
      ctrl = useGenUIStream();
      return <div data-out>{ctrl.text()}</div>;
    });
    try {
      async function* chunks() {
        yield "root = ";
        yield 'Heading("Live", 2)';
      }
      await ctrl.consume(chunks());
      await tick();
      expect(ctrl.isStreaming()).toBe(false);
      expect(ctrl.text()).toBe('root = Heading("Live", 2)');
      expect(view.container.textContent).toBe('root = Heading("Live", 2)');
    } finally {
      view.cleanup();
    }
  });
});

describe("GenUIMessage & GenUIChat", () => {
  it("renders mixed prose + interactive UI and dispatches suggestion & action callbacks", async () => {
    const onSend = vi.fn<(t: string) => void>();
    const onAction = vi.fn<(a: GenUIAction, msgId: string) => void>();
    const [messages, setMessages] = createSignal<GenUIChatMessage[]>([]);

    const view = mount(() => (
      <GenUIChat
        messages={messages()}
        onSend={onSend}
        onAction={onAction}
        suggestions={["Show Q1 ARR"]}
      />
    ));

    try {
      const chip = [...view.container.querySelectorAll("button")].find((b) => b.textContent === "Show Q1 ARR");
      chip!.click();
      expect(onSend).toHaveBeenCalledWith("Show Q1 ARR");

      setMessages([
        { id: "u1", role: "user", content: "Show Q1 ARR" },
        {
          id: "a1",
          role: "assistant",
          content: 'Summary below:\n\n```openui\nroot = Button("Export", "export:csv", "outline")\n```',
        },
      ]);
      await tick();

      expect(view.container.textContent).toContain("Summary below:");
      const exportBtn = [...view.container.querySelectorAll("button")].find((b) => b.textContent?.trim() === "Export");
      exportBtn!.click();
      await tick();
      expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ type: "export:csv" }), "a1");
    } finally {
      view.cleanup();
    }
  });

  it("shows Typing indicator while assistant message is streaming with empty content", () => {
    const view = mount(() => <GenUIMessage from="assistant" content="" streaming />);
    try {
      expect(view.container.querySelector(".ld-typing")).not.toBeNull();
    } finally {
      view.cleanup();
    }
  });
});
