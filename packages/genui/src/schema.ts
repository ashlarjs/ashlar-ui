/*
 * Zero-dependency schema builder for Generative UI component catalogs, with duck-typed
 * interoperability for Zod (v3/v4 `safeParse`) and Standard Schema v1 (`~standard.validate`).
 */

export type ElementNode = {
  kind: "element";
  id: string;
  type: string;
  props: Record<string, unknown>;
  partial?: boolean;
};

export type PendingNode = {
  kind: "pending";
  id: string;
};

export type GenUINodeValue = ElementNode | PendingNode;

export function isElementNode(value: unknown): value is ElementNode {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as { kind?: unknown }).kind === "element" &&
    typeof (value as { type?: unknown }).type === "string"
  );
}

export function isPendingNode(value: unknown): value is PendingNode {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as { kind?: unknown }).kind === "pending" &&
    typeof (value as { id?: unknown }).id === "string"
  );
}

export function isNodeValue(value: unknown): value is GenUINodeValue {
  return isElementNode(value) || isPendingNode(value);
}

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

/** Minimal Zod v3/v4 duck type so callers can pass Zod schemas without a hard dependency. */
export interface ZodLike<T = unknown> {
  safeParse(value: unknown): { success: true; data: T } | { success: false; error?: { message?: string } };
  description?: string;
  _def?: Record<string, unknown>;
  def?: Record<string, unknown>;
}

/** Standard Schema v1 duck type (Valibot, ArkType, Zod v4, etc.). */
export interface StandardSchemaLike<T = unknown> {
  "~standard": {
    version: 1;
    validate(value: unknown): { value: T } | { issues: ReadonlyArray<{ message: string }> };
  };
}

export type SchemaKind =
  | "string"
  | "number"
  | "boolean"
  | "enum"
  | "literal"
  | "array"
  | "object"
  | "record"
  | "union"
  | "ref"
  | "node"
  | "any"
  | "optional";

export interface BuiltinSchema<T = unknown> {
  readonly _ashlarSchema: true;
  readonly kind: SchemaKind;
  readonly description?: string;
  readonly defaultValue?: T;
  readonly hasDefault?: boolean;
  /** Phantom type carrier for `Infer<S>`. */
  readonly _output?: T;
  parse(value: unknown): ValidationResult<T>;
  optional(): BuiltinSchema<T | undefined>;
  default(value: T): BuiltinSchema<T>;
  describe(description: string): BuiltinSchema<T>;
  toSignature(): string;
  toJSONSchema(): Record<string, unknown>;
}

export interface ObjectSchema<Shape extends Record<string, AnySchema>>
  extends BuiltinSchema<InferShape<Shape>> {
  readonly kind: "object";
  readonly shape: Shape;
}

export interface RefSchema<Name extends string = string> extends BuiltinSchema<GenUINodeValue> {
  readonly kind: "ref";
  readonly target: Name;
}

export type AnySchema<T = unknown> = BuiltinSchema<T> | ZodLike<T> | StandardSchemaLike<T>;

export type Infer<S> = S extends BuiltinSchema<infer T>
  ? T
  : S extends ZodLike<infer T>
    ? T
    : S extends StandardSchemaLike<infer T>
      ? T
      : unknown;

type OptionalKeys<Shape extends Record<string, AnySchema>> = {
  [K in keyof Shape]: undefined extends Infer<Shape[K]> ? K : never;
}[keyof Shape];

type RequiredKeys<Shape extends Record<string, AnySchema>> = Exclude<keyof Shape, OptionalKeys<Shape>>;

export type InferShape<Shape extends Record<string, AnySchema>> = {
  [K in RequiredKeys<Shape>]: Infer<Shape[K]>;
} & {
  [K in OptionalKeys<Shape>]?: Infer<Shape[K]>;
};

export function isBuiltinSchema(schema: unknown): schema is BuiltinSchema {
  return typeof schema === "object" && schema !== null && "_ashlarSchema" in schema;
}

function isZodLike(schema: unknown): schema is ZodLike {
  return typeof schema === "object" && schema !== null && typeof (schema as ZodLike).safeParse === "function";
}

function isStandardSchema(schema: unknown): schema is StandardSchemaLike {
  return (
    typeof schema === "object" &&
    schema !== null &&
    "~standard" in schema &&
    typeof (schema as StandardSchemaLike)["~standard"]?.validate === "function"
  );
}

function makeSchema<T>(spec: {
  kind: SchemaKind;
  description?: string;
  defaultValue?: T;
  hasDefault?: boolean;
  parse: (value: unknown) => ValidationResult<T>;
  toSignature: () => string;
  toJSONSchema: () => Record<string, unknown>;
  extra?: Record<string, unknown>;
}): BuiltinSchema<T> {
  const base: BuiltinSchema<T> = {
    _ashlarSchema: true,
    kind: spec.kind,
    description: spec.description,
    defaultValue: spec.defaultValue,
    hasDefault: spec.hasDefault,
    parse(value: unknown): ValidationResult<T> {
      if (value === undefined && spec.hasDefault) {
        return { ok: true, value: spec.defaultValue as T };
      }
      return spec.parse(value);
    },
    optional(): BuiltinSchema<T | undefined> {
      return optional(base);
    },
    default(value: T): BuiltinSchema<T> {
      return makeSchema<T>({
        ...spec,
        defaultValue: value,
        hasDefault: true,
      });
    },
    describe(description: string): BuiltinSchema<T> {
      return makeSchema<T>({
        ...spec,
        description,
      });
    },
    toSignature: spec.toSignature,
    toJSONSchema(): Record<string, unknown> {
      const json = spec.toJSONSchema();
      if (spec.description) json.description = spec.description;
      if (spec.hasDefault) json.default = spec.defaultValue;
      return json;
    },
    ...spec.extra,
  };
  return base;
}

function optional<T>(inner: BuiltinSchema<T>): BuiltinSchema<T | undefined> {
  return makeSchema<T | undefined>({
    kind: "optional",
    description: inner.description,
    parse(value) {
      if (value === undefined || value === null) return { ok: true, value: undefined };
      return inner.parse(value);
    },
    toSignature: () => inner.toSignature(),
    toJSONSchema: () => inner.toJSONSchema(),
    extra: { inner },
  });
}

/** Validate any supported schema (built-in `s.*`, Zod, or Standard Schema v1). */
export function validateSchema<T>(schema: AnySchema<T>, value: unknown): ValidationResult<T> {
  if (isBuiltinSchema(schema)) return schema.parse(value);
  if (isZodLike(schema)) {
    const res = schema.safeParse(value);
    if (res.success) return { ok: true, value: res.data };
    return { ok: false, error: res.error?.message ?? "Invalid value" };
  }
  if (isStandardSchema(schema)) {
    const res = schema["~standard"].validate(value);
    if ("issues" in res) return { ok: false, error: res.issues[0]?.message ?? "Invalid value" };
    return { ok: true, value: res.value };
  }
  return { ok: true, value: value as T };
}

/** Check whether a schema accepts `undefined` (optional or has default). */
export function isOptionalSchema(schema: AnySchema): boolean {
  if (isBuiltinSchema(schema)) {
    return schema.kind === "optional" || Boolean(schema.hasDefault);
  }
  const probe = validateSchema(schema, undefined);
  return probe.ok;
}

/** Extract field schemas & declaration order from an object schema (built-in or Zod object). */
export function getObjectShape(schema: AnySchema): Record<string, AnySchema> {
  if (isBuiltinSchema(schema) && schema.kind === "object") {
    return (schema as ObjectSchema<Record<string, AnySchema>>).shape;
  }
  if (isZodLike(schema)) {
    const def = (schema.def ?? schema._def) as { shape?: Record<string, AnySchema> | (() => Record<string, AnySchema>) } | undefined;
    if (def?.shape) return typeof def.shape === "function" ? def.shape() : def.shape;
    const direct = (schema as unknown as { shape?: Record<string, AnySchema> }).shape;
    if (direct && typeof direct === "object") return direct;
  }
  return {};
}

/** Human/LLM-readable compact type signature for prompt compilation. */
export function describeSchema(schema: AnySchema): string {
  if (isBuiltinSchema(schema)) return schema.toSignature();
  if (isZodLike(schema)) {
    const def = (schema.def ?? schema._def) as Record<string, unknown> | undefined;
    const type = String(def?.type ?? def?.typeName ?? "").toLowerCase();
    if (type.includes("optional") || type.includes("default")) {
      const inner = (def?.innerType ?? def?.element) as AnySchema | undefined;
      return inner ? describeSchema(inner) : "unknown";
    }
    if (type.includes("string")) return "string";
    if (type.includes("number") || type.includes("int")) return "number";
    if (type.includes("bool")) return "boolean";
    if (type.includes("enum")) {
      const vals = (def?.values ?? (def?.entries ? Object.values(def.entries as Record<string, string>) : [])) as string[];
      if (vals.length) return vals.map((v) => JSON.stringify(v)).join(" | ");
    }
    if (type.includes("array")) {
      const item = (def?.element ?? def?.type) as AnySchema | undefined;
      return item && typeof item === "object" ? `${describeSchema(item)}[]` : "unknown[]";
    }
    if (type.includes("object")) {
      const shape = getObjectShape(schema);
      const entries = Object.entries(shape).map(([k, v]) => `${k}${isOptionalSchema(v) ? "?" : ""}: ${describeSchema(v)}`);
      return `{ ${entries.join(", ")} }`;
    }
  }
  return "unknown";
}

export function schemaDescription(schema: AnySchema): string | undefined {
  if (isBuiltinSchema(schema)) return schema.description;
  if (isZodLike(schema)) return schema.description;
  return undefined;
}

export function schemaToJSON(schema: AnySchema): Record<string, unknown> {
  if (isBuiltinSchema(schema)) return schema.toJSONSchema();
  return { type: "object" };
}

/** Composable zero-dependency schema constructors. */
export const s = {
  string(description?: string): BuiltinSchema<string> {
    return makeSchema<string>({
      kind: "string",
      description,
      parse(v) {
        if (typeof v === "string") return { ok: true, value: v };
        if (typeof v === "number" || typeof v === "boolean") return { ok: true, value: String(v) };
        return { ok: false, error: `Expected string, got ${typeof v}` };
      },
      toSignature: () => "string",
      toJSONSchema: () => ({ type: "string" }),
    });
  },

  number(description?: string): BuiltinSchema<number> {
    return makeSchema<number>({
      kind: "number",
      description,
      parse(v) {
        if (typeof v === "number" && Number.isFinite(v)) return { ok: true, value: v };
        if (typeof v === "string" && v.trim() !== "") {
          const n = Number(v);
          if (Number.isFinite(n)) return { ok: true, value: n };
        }
        return { ok: false, error: `Expected number, got ${typeof v}` };
      },
      toSignature: () => "number",
      toJSONSchema: () => ({ type: "number" }),
    });
  },

  boolean(description?: string): BuiltinSchema<boolean> {
    return makeSchema<boolean>({
      kind: "boolean",
      description,
      parse(v) {
        if (typeof v === "boolean") return { ok: true, value: v };
        if (v === "true") return { ok: true, value: true };
        if (v === "false") return { ok: true, value: false };
        return { ok: false, error: `Expected boolean, got ${typeof v}` };
      },
      toSignature: () => "boolean",
      toJSONSchema: () => ({ type: "boolean" }),
    });
  },

  enum<const T extends readonly [string, ...string[]]>(values: T, description?: string): BuiltinSchema<T[number]> {
    const allowed = new Set<string>(values);
    return makeSchema<T[number]>({
      kind: "enum",
      description,
      parse(v) {
        if (typeof v === "string" && allowed.has(v)) return { ok: true, value: v as T[number] };
        return { ok: false, error: `Expected one of ${values.join(", ")}` };
      },
      toSignature: () => values.map((v) => JSON.stringify(v)).join(" | "),
      toJSONSchema: () => ({ type: "string", enum: [...values] }),
    });
  },

  literal<const T extends string | number | boolean>(value: T, description?: string): BuiltinSchema<T> {
    return makeSchema<T>({
      kind: "literal",
      description,
      parse(v) {
        if (v === value) return { ok: true, value };
        return { ok: false, error: `Expected ${JSON.stringify(value)}` };
      },
      toSignature: () => JSON.stringify(value),
      toJSONSchema: () => ({ const: value }),
    });
  },

  array<T>(item: AnySchema<T>, description?: string): BuiltinSchema<T[]> {
    return makeSchema<T[]>({
      kind: "array",
      description,
      parse(v) {
        if (!Array.isArray(v)) {
          // Streaming tolerance: wrap a single valid item in an array if the model omitted brackets.
          const single = validateSchema(item, v);
          if (single.ok) return { ok: true, value: [single.value] };
          return { ok: false, error: "Expected array" };
        }
        const out: T[] = [];
        for (const entry of v) {
          const parsed = validateSchema(item, entry);
          if (parsed.ok) out.push(parsed.value);
        }
        return { ok: true, value: out };
      },
      toSignature: () => {
        const inner = describeSchema(item);
        return inner.includes("|") ? `(${inner})[]` : `${inner}[]`;
      },
      toJSONSchema: () => ({ type: "array", items: schemaToJSON(item) }),
    });
  },

  object<Shape extends Record<string, AnySchema>>(shape: Shape, description?: string): ObjectSchema<Shape> {
    return makeSchema<InferShape<Shape>>({
      kind: "object",
      description,
      parse(v) {
        if (typeof v !== "object" || v === null || Array.isArray(v)) {
          return { ok: false, error: "Expected object" };
        }
        const src = v as Record<string, unknown>;
        const out: Record<string, unknown> = {};
        for (const [key, fieldSchema] of Object.entries(shape)) {
          const parsed = validateSchema(fieldSchema, src[key]);
          if (parsed.ok) {
            if (parsed.value !== undefined) out[key] = parsed.value;
          } else if (!isOptionalSchema(fieldSchema)) {
            return { ok: false, error: `${key}: ${parsed.error}` };
          }
        }
        return { ok: true, value: out as InferShape<Shape> };
      },
      toSignature: () => {
        const parts = Object.entries(shape).map(
          ([k, field]) => `${k}${isOptionalSchema(field) ? "?" : ""}: ${describeSchema(field)}`,
        );
        return `{ ${parts.join(", ")} }`;
      },
      toJSONSchema: () => {
        const properties: Record<string, unknown> = {};
        const required: string[] = [];
        for (const [k, field] of Object.entries(shape)) {
          properties[k] = schemaToJSON(field);
          if (!isOptionalSchema(field)) required.push(k);
        }
        return { type: "object", properties, ...(required.length ? { required } : {}) };
      },
      extra: { shape },
    }) as ObjectSchema<Shape>;
  },

  record<T>(valueSchema: AnySchema<T>, description?: string): BuiltinSchema<Record<string, T>> {
    return makeSchema<Record<string, T>>({
      kind: "record",
      description,
      parse(v) {
        if (typeof v !== "object" || v === null || Array.isArray(v)) {
          return { ok: false, error: "Expected record object" };
        }
        const out: Record<string, T> = {};
        for (const [k, raw] of Object.entries(v as Record<string, unknown>)) {
          const parsed = validateSchema(valueSchema, raw);
          if (parsed.ok) out[k] = parsed.value;
        }
        return { ok: true, value: out };
      },
      toSignature: () => `Record<string, ${describeSchema(valueSchema)}>`,
      toJSONSchema: () => ({ type: "object", additionalProperties: schemaToJSON(valueSchema) }),
    });
  },

  union<T extends readonly [AnySchema, AnySchema, ...AnySchema[]]>(
    options: T,
    description?: string,
  ): BuiltinSchema<Infer<T[number]>> {
    return makeSchema<Infer<T[number]>>({
      kind: "union",
      description,
      parse(v) {
        for (const opt of options) {
          const res = validateSchema(opt, v);
          if (res.ok) return res as ValidationResult<Infer<T[number]>>;
        }
        return { ok: false, error: "Value did not match any union option" };
      },
      toSignature: () => options.map((o) => describeSchema(o)).join(" | "),
      toJSONSchema: () => ({ anyOf: options.map((o) => schemaToJSON(o)) }),
    });
  },

  /** Typed reference to a specific registered component (exposed as `Component.ref`). */
  ref<Name extends string>(target: Name, description?: string): RefSchema<Name> {
    return makeSchema<GenUINodeValue>({
      kind: "ref",
      description,
      parse(v) {
        if (isPendingNode(v)) return { ok: true, value: v };
        if (isElementNode(v) && v.type === target) return { ok: true, value: v };
        return { ok: false, error: `Expected ${target} element` };
      },
      toSignature: () => target,
      toJSONSchema: () => ({ $ref: `#/$defs/${target}` }),
      extra: { target },
    }) as RefSchema<Name>;
  },

  /** Any registered component node (for flexible layout containers like `Stack`, `Grid`, `Card`). */
  node(description?: string): BuiltinSchema<GenUINodeValue> {
    return makeSchema<GenUINodeValue>({
      kind: "node",
      description,
      parse(v) {
        if (isNodeValue(v)) return { ok: true, value: v };
        return { ok: false, error: "Expected UI component" };
      },
      toSignature: () => "Component",
      toJSONSchema: () => ({ type: "object", description: "Any registered component node" }),
    });
  },

  any(description?: string): BuiltinSchema<unknown> {
    return makeSchema<unknown>({
      kind: "any",
      description,
      parse: (v) => ({ ok: true, value: v }),
      toSignature: () => "any",
      toJSONSchema: () => ({}),
    });
  },

  optional,
};
