/*
 * Component catalog definitions (`defineComponent`, `createLibrary`), prompt compiler
 * (`library.prompt()`), and JSON Schema exporter (`library.toJSONSchema()`).
 */
import type { JSX } from "@solidjs/web";
import {
  describeSchema,
  getObjectShape,
  isOptionalSchema,
  s,
  schemaDescription,
  schemaToJSON,
  type AnySchema,
  type Infer,
  type RefSchema,
} from "./schema";

export type GenUIAction = {
  /** Machine-readable action identifier, e.g. `"export:csv"` or `"form:submit"`. */
  type: string;
  /** Optional human-readable label (e.g. button text). */
  label?: string;
  /** Optional structured payload emitted by the component. */
  payload?: Record<string, unknown>;
  /** Snapshot of all current form values inside the GenUIRenderer, if any. */
  formValues?: Record<string, unknown>;
};

export type ComponentRenderContext<Props = Record<string, unknown>> = {
  /** Validated props for this component instance. */
  props: Props;
  /** Stable symbol / path ID for this node. */
  id: string;
  /** Render a child node or array of child nodes safely. */
  renderNode: (value: unknown) => JSX.Element;
  /** True while the LLM stream is still arriving. */
  isStreaming: () => boolean;
  /** Emit a typed host action back to the application / agent. */
  sendAction: (action: GenUIAction) => void;
  /** Reactive map of form field values inside this renderer. */
  formValues: () => Record<string, unknown>;
  /** Update a single form field value inside this renderer. */
  setFormValue: (name: string, value: unknown) => void;
};

export type DefineComponentConfig<Name extends string, PropsSchema extends AnySchema> = {
  name: Name;
  description: string;
  props: PropsSchema;
  component: (ctx: ComponentRenderContext<Infer<PropsSchema>>) => JSX.Element;
  /** Optional grouping label used in `library.prompt()` (e.g. `"Layout"`, `"Charts"`, `"Forms"`). */
  group?: string;
};

export interface DefinedComponent<
  Name extends string = string,
  PropsSchema extends AnySchema = AnySchema,
> {
  readonly name: Name;
  readonly description: string;
  readonly group?: string;
  readonly props: PropsSchema;
  /** Ordered prop names used to bind positional arguments in OpenUI Lang. */
  readonly propOrder: readonly string[];
  /** Reference schema token for child slots (matches OpenUI's `Component.ref`). */
  readonly ref: RefSchema<Name>;
  readonly component: (ctx: ComponentRenderContext<Infer<PropsSchema>>) => JSX.Element;
}

/** Define a schema-typed Generative UI component with a `.ref` slot token. */
export function defineComponent<Name extends string, PropsSchema extends AnySchema>(
  config: DefineComponentConfig<Name, PropsSchema>,
): DefinedComponent<Name, PropsSchema> {
  const shape = getObjectShape(config.props);
  return {
    name: config.name,
    description: config.description,
    group: config.group,
    props: config.props,
    propOrder: Object.keys(shape),
    ref: s.ref(config.name),
    component: config.component,
  };
}

export type PromptOptions = {
  /** Extra domain-specific instructions appended to the system prompt. */
  additionalRules?: string[];
  /** Custom few-shot OpenUI Lang examples. Defaults to the library's built-in examples. */
  examples?: string[];
  /** Omit few-shot examples to save tokens. */
  includeExamples?: boolean;
  /**
   * When true, instructs the model it may mix concise conversational prose with fenced
   * ` ```openui ` UI blocks (for use with `<GenUIMessage>` / `<GenUIChat>`).
   */
  mixedMode?: boolean;
};

export type CreateLibraryConfig = {
  /** Default root component name the model should bind to `root = ...`. */
  root: string;
  components: readonly DefinedComponent<string, AnySchema>[];
  /** Optional intro sentence for `library.prompt()`. */
  preamble?: string;
  /** Default few-shot OpenUI Lang examples included by `library.prompt()`. */
  examples?: string[];
};

export interface GenUILibrary {
  readonly root: string;
  readonly components: ReadonlyMap<string, DefinedComponent<string, AnySchema>>;
  readonly componentList: readonly DefinedComponent<string, AnySchema>[];
  get(name: string): DefinedComponent<string, AnySchema> | undefined;
  /** Create a new library inheriting all components plus overrides/additions. */
  extend(
    extra: readonly DefinedComponent<string, AnySchema>[],
    overrides?: Partial<Pick<CreateLibraryConfig, "root" | "preamble" | "examples">>,
  ): GenUILibrary;
  /** Compile a compact LLM system prompt describing OpenUI Lang syntax and every component. */
  prompt(options?: PromptOptions): string;
  /** Export a JSON Schema `$defs` map of every component's props. */
  toJSONSchema(): Record<string, unknown>;
}

function formatSignature(comp: DefinedComponent<string, AnySchema>): string {
  const shape = getObjectShape(comp.props);
  const args = Object.entries(shape).map(([key, field]) => {
    const opt = isOptionalSchema(field) ? "?" : "";
    return `${key}${opt}: ${describeSchema(field)}`;
  });
  return `${comp.name}(${args.join(", ")}) — ${comp.description}`;
}

/** Bundle `defineComponent` entries into a validated Generative UI library. */
export function createLibrary(config: CreateLibraryConfig): GenUILibrary {
  const map = new Map<string, DefinedComponent<string, AnySchema>>();
  for (const c of config.components) map.set(c.name, c);
  const list = [...map.values()];

  return {
    root: config.root,
    components: map,
    componentList: list,

    get(name: string) {
      return map.get(name);
    },

    extend(extra, overrides) {
      const merged = new Map(map);
      for (const c of extra) merged.set(c.name, c);
      return createLibrary({
        root: overrides?.root ?? config.root,
        preamble: overrides?.preamble ?? config.preamble,
        examples: overrides?.examples ?? config.examples,
        components: [...merged.values()],
      });
    },

    prompt(options?: PromptOptions) {
      const includeExamples = options?.includeExamples ?? true;
      const examples = options?.examples ?? config.examples ?? [];
      const groups = new Map<string, DefinedComponent<string, AnySchema>[]>();
      for (const comp of list) {
        const g = comp.group ?? "Components";
        const bucket = groups.get(g) ?? [];
        bucket.push(comp);
        groups.set(g, bucket);
      }

      const lines: string[] = [
        config.preamble ??
          "You respond with interactive UI written in OpenUI Lang — a compact, line-oriented declarative UI language.",
        "",
        "## OpenUI Lang syntax",
        `- Start with \`root = ${config.root}(...)\` and define each referenced symbol on its own line (\`name = Expr\`).`,
        "- Forward references are allowed: reference child symbols before defining them so the top layout renders immediately while streaming.",
        "- Pass arguments positionally in the listed parameter order, or by name (`key: value`).",
        "- Supported literals: strings (`\"...\"`), numbers, booleans (`true`/`false`), arrays (`[...]`), objects (`{ key: value }`).",
        options?.mixedMode
          ? "- Only use components from the catalog below. You may write concise prose and wrap interactive UI sections inside ```openui ... ``` code fences."
          : "- Only use components from the catalog below. Output raw OpenUI Lang (no markdown prose around it).",
        "",
        "## Component catalog",
      ];

      for (const [group, items] of groups) {
        lines.push(`### ${group}`);
        for (const comp of items) {
          lines.push(`- ${formatSignature(comp)}`);
          const shape = getObjectShape(comp.props);
          const notes = Object.entries(shape)
            .map(([k, field]) => {
              const d = schemaDescription(field);
              return d ? `${k}: ${d}` : null;
            })
            .filter(Boolean);
          if (notes.length) lines.push(`  Props: ${notes.join("; ")}`);
        }
      }

      if (options?.additionalRules?.length) {
        lines.push("", "## Additional rules");
        for (const rule of options.additionalRules) lines.push(`- ${rule}`);
      }

      if (includeExamples && examples.length) {
        lines.push("", "## Example");
        for (const ex of examples) {
          lines.push("```openui", ex.trim(), "```");
        }
      }

      return lines.join("\n");
    },

    toJSONSchema() {
      const defs: Record<string, unknown> = {};
      for (const comp of list) {
        defs[comp.name] = {
          description: comp.description,
          ...schemaToJSON(comp.props),
        };
      }
      return {
        $schema: "https://json-schema.org/draft/2020-12/schema",
        title: "AshlarUI Generative UI Library",
        root: config.root,
        $defs: defs,
      };
    },
  };
}
