/*
 * Incremental OpenUI Lang parser with streaming tolerance, forward-reference resolution,
 * cycle protection, and automatic JSON tree fallback.
 *
 * OpenUI Lang example:
 *   root = Stack([header, kpis, chart])
 *   header = Heading("Q1 Revenue", 2)
 *   kpis = Grid([mrr, growth], 2)
 *   mrr = Metric("MRR", "$48.2K", "+14.2%", "up")
 *   growth = Metric("Net Retention", "118%", "+3.1%", "up")
 *   chart = BarChart(["Jan", "Feb", "Mar"], [Series("Revenue", [38000, 42500, 48200])])
 */
import type { GenUILibrary } from "./library";
import {
  getObjectShape,
  isElementNode,
  isOptionalSchema,
  validateSchema,
  type ElementNode,
  type PendingNode,
} from "./schema";

export type ParseError = {
  message: string;
  line?: number;
  symbol?: string;
};

export type ParseResult = {
  root: ElementNode | null;
  symbols: Record<string, unknown>;
  unresolved: string[];
  errors: ParseError[];
  format: "openui" | "json" | "empty";
};

type TokenKind =
  | "ident"
  | "string"
  | "number"
  | "boolean"
  | "null"
  | "lparen"
  | "rparen"
  | "lbracket"
  | "rbracket"
  | "lbrace"
  | "rbrace"
  | "comma"
  | "colon"
  | "equals"
  | "eof";

type Token = {
  kind: TokenKind;
  value: unknown;
  raw: string;
  line: number;
  incomplete?: boolean;
};

type AstExpr =
  | { kind: "literal"; value: unknown; line: number; incomplete?: boolean }
  | { kind: "ref"; name: string; line: number; incomplete?: boolean }
  | { kind: "array"; items: AstExpr[]; line: number; incomplete?: boolean }
  | { kind: "object"; entries: Array<{ key: string; value: AstExpr }>; line: number; incomplete?: boolean }
  | {
      kind: "call";
      callee: string;
      args: Array<{ name?: string; value: AstExpr }>;
      line: number;
      incomplete?: boolean;
    };

/** Strip markdown code fences if the model wrapped OpenUI Lang or JSON in ```...```. */
function unwrapFences(input: string): string {
  const trimmed = input.trim();
  const fenceStart = trimmed.match(/```(?:openui(?:-lang)?|json)?[ \t]*\r?\n/i);
  if (!fenceStart || fenceStart.index === undefined) return trimmed;
  const after = trimmed.slice(fenceStart.index + fenceStart[0].length);
  const closeIdx = after.lastIndexOf("```");
  return (closeIdx >= 0 ? after.slice(0, closeIdx) : after).trim();
}

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let line = 1;
  const len = source.length;

  while (i < len) {
    const ch = source[i]!;

    if (ch === "\n") {
      line++;
      i++;
      continue;
    }
    if (ch === " " || ch === "\t" || ch === "\r" || ch === ";") {
      i++;
      continue;
    }
    // Single-line comments: `// ...` or `# ...`
    if ((ch === "/" && source[i + 1] === "/") || ch === "#") {
      while (i < len && source[i] !== "\n") i++;
      continue;
    }
    // Block comments: `/* ... */`
    if (ch === "/" && source[i + 1] === "*") {
      i += 2;
      while (i < len && !(source[i] === "*" && source[i + 1] === "/")) {
        if (source[i] === "\n") line++;
        i++;
      }
      i += 2;
      continue;
    }

    if (ch === "(") { tokens.push({ kind: "lparen", value: ch, raw: ch, line }); i++; continue; }
    if (ch === ")") { tokens.push({ kind: "rparen", value: ch, raw: ch, line }); i++; continue; }
    if (ch === "[") { tokens.push({ kind: "lbracket", value: ch, raw: ch, line }); i++; continue; }
    if (ch === "]") { tokens.push({ kind: "rbracket", value: ch, raw: ch, line }); i++; continue; }
    if (ch === "{") { tokens.push({ kind: "lbrace", value: ch, raw: ch, line }); i++; continue; }
    if (ch === "}") { tokens.push({ kind: "rbrace", value: ch, raw: ch, line }); i++; continue; }
    if (ch === ",") { tokens.push({ kind: "comma", value: ch, raw: ch, line }); i++; continue; }
    if (ch === ":") { tokens.push({ kind: "colon", value: ch, raw: ch, line }); i++; continue; }
    if (ch === "=") { tokens.push({ kind: "equals", value: ch, raw: ch, line }); i++; continue; }

    // String literal (double or single quote)
    if (ch === '"' || ch === "'") {
      const quote = ch;
      const startLine = line;
      i++;
      let out = "";
      let closed = false;
      while (i < len) {
        const c = source[i]!;
        if (c === "\\") {
          i++;
          if (i >= len) break;
          const esc = source[i]!;
          if (esc === "n") out += "\n";
          else if (esc === "r") out += "\r";
          else if (esc === "t") out += "\t";
          else if (esc === "u" && i + 4 < len) {
            const hex = source.slice(i + 1, i + 5);
            const code = parseInt(hex, 16);
            if (!Number.isNaN(code)) {
              out += String.fromCharCode(code);
              i += 4;
            }
          } else {
            out += esc;
          }
          i++;
          continue;
        }
        if (c === quote) {
          closed = true;
          i++;
          break;
        }
        if (c === "\n") line++;
        out += c;
        i++;
      }
      tokens.push({ kind: "string", value: out, raw: out, line: startLine, incomplete: !closed });
      continue;
    }

    // Number literal
    if (ch === "-" || (ch >= "0" && ch <= "9")) {
      const start = i;
      if (ch === "-") i++;
      while (i < len && source[i]! >= "0" && source[i]! <= "9") i++;
      if (source[i] === "." && source[i + 1] !== undefined && source[i + 1]! >= "0" && source[i + 1]! <= "9") {
        i++;
        while (i < len && source[i]! >= "0" && source[i]! <= "9") i++;
      }
      if (source[i] === "e" || source[i] === "E") {
        i++;
        if (source[i] === "+" || source[i] === "-") i++;
        while (i < len && source[i]! >= "0" && source[i]! <= "9") i++;
      }
      const raw = source.slice(start, i);
      const n = Number(raw);
      if (raw !== "-" && Number.isFinite(n)) {
        tokens.push({ kind: "number", value: n, raw, line });
        continue;
      }
      // Standalone '-' falls through and is skipped
      i = start + 1;
      continue;
    }

    // Identifier / keyword
    if (/[A-Za-z_$]/.test(ch)) {
      const start = i;
      while (i < len && /[A-Za-z0-9_$-]/.test(source[i]!)) i++;
      const raw = source.slice(start, i);
      if (raw === "true") tokens.push({ kind: "boolean", value: true, raw, line });
      else if (raw === "false") tokens.push({ kind: "boolean", value: false, raw, line });
      else if (raw === "null") tokens.push({ kind: "null", value: null, raw, line });
      else tokens.push({ kind: "ident", value: raw, raw, line });
      continue;
    }

    // Skip unknown punctuation safely so streaming glitches don't stall lexing
    i++;
  }

  tokens.push({ kind: "eof", value: "", raw: "", line });
  return tokens;
}

class OpenUIParser {
  private pos = 0;
  readonly errors: ParseError[] = [];

  constructor(private readonly tokens: Token[]) {}

  private peek(offset = 0): Token {
    return this.tokens[this.pos + offset] ?? this.tokens[this.tokens.length - 1]!;
  }

  private next(): Token {
    const t = this.peek();
    if (t.kind !== "eof") this.pos++;
    return t;
  }

  parseStatements(): Map<string, AstExpr> {
    const bindings = new Map<string, AstExpr>();
    let anonIndex = 0;

    while (this.peek().kind !== "eof") {
      // Standard binding: `ident = Expr`
      if (this.peek().kind === "ident" && this.peek(1).kind === "equals") {
        const nameTok = this.next();
        this.next(); // consume '='
        if (this.peek().kind === "eof") break;
        const expr = this.parseExpr();
        if (expr) bindings.set(String(nameTok.value), expr);
        continue;
      }
      // Bare top-level expression (e.g. single component call without `root =`)
      const start = this.pos;
      const expr = this.parseExpr();
      if (expr) {
        const key = bindings.size === 0 ? "root" : `_expr_${anonIndex++}`;
        bindings.set(key, expr);
      } else if (this.pos === start) {
        this.next();
      }
    }
    return bindings;
  }

  private parseExpr(): AstExpr | null {
    const tok = this.peek();
    if (tok.kind === "eof") return null;

    if (tok.kind === "string" || tok.kind === "number" || tok.kind === "boolean" || tok.kind === "null") {
      this.next();
      return { kind: "literal", value: tok.value, line: tok.line, incomplete: tok.incomplete };
    }

    if (tok.kind === "lbracket") return this.parseArray();
    if (tok.kind === "lbrace") return this.parseObject();

    if (tok.kind === "ident") {
      this.next();
      const name = String(tok.value);
      if (this.peek().kind === "lparen") {
        return this.parseCall(name, tok.line);
      }
      return { kind: "ref", name, line: tok.line };
    }

    return null;
  }

  private parseArray(): AstExpr {
    const open = this.next(); // '['
    const items: AstExpr[] = [];
    let incomplete = false;

    while (this.peek().kind !== "rbracket" && this.peek().kind !== "eof") {
      // Guard against runaway unclosed array bleeding into a new top-level `ident =` binding
      if (this.peek().kind === "ident" && this.peek(1).kind === "equals") {
        incomplete = true;
        break;
      }
      const before = this.pos;
      const item = this.parseExpr();
      if (item) {
        items.push(item);
        if (item.incomplete) incomplete = true;
      }
      if (this.peek().kind === "comma") {
        this.next();
      } else if (this.peek().kind !== "rbracket") {
        if (this.pos === before) this.next();
        if (this.peek().kind === "eof") {
          incomplete = true;
          break;
        }
      }
    }

    if (this.peek().kind === "rbracket") this.next();
    else incomplete = true;

    return { kind: "array", items, line: open.line, incomplete };
  }

  private parseObject(): AstExpr {
    const open = this.next(); // '{'
    const entries: Array<{ key: string; value: AstExpr }> = [];
    let incomplete = false;

    while (this.peek().kind !== "rbrace" && this.peek().kind !== "eof") {
      const keyTok = this.peek();
      if (keyTok.kind !== "ident" && keyTok.kind !== "string") {
        if (keyTok.kind === "comma") {
          this.next();
          continue;
        }
        incomplete = true;
        break;
      }
      this.next();
      if (this.peek().kind !== "colon") {
        incomplete = true;
        break;
      }
      this.next(); // ':'
      const val = this.parseExpr();
      if (!val) {
        incomplete = true;
        break;
      }
      entries.push({ key: String(keyTok.value), value: val });
      if (val.incomplete) incomplete = true;
      if (this.peek().kind === "comma") this.next();
    }

    if (this.peek().kind === "rbrace") this.next();
    else incomplete = true;

    return { kind: "object", entries, line: open.line, incomplete };
  }

  private parseCall(callee: string, line: number): AstExpr {
    this.next(); // '('
    const args: Array<{ name?: string; value: AstExpr }> = [];
    let incomplete = false;

    while (this.peek().kind !== "rparen" && this.peek().kind !== "eof") {
      // Named argument: `key: value` or `key = value`
      if (
        this.peek().kind === "ident" &&
        (this.peek(1).kind === "colon" || this.peek(1).kind === "equals")
      ) {
        // If `ident = ...` starts on a new line at the next statement after an unclosed call, stop!
        const nextTok = this.peek();
        if (this.peek(1).kind === "equals" && nextTok.line > line && this.peek(2).kind === "ident" && this.peek(3).kind === "lparen") {
          incomplete = true;
          break;
        }
        const keyTok = this.next();
        this.next(); // ':' or '='
        const val = this.parseExpr();
        if (!val) {
          incomplete = true;
          break;
        }
        args.push({ name: String(keyTok.value), value: val });
        if (val.incomplete) incomplete = true;
      } else {
        const before = this.pos;
        const val = this.parseExpr();
        if (val) {
          args.push({ value: val });
          if (val.incomplete) incomplete = true;
        } else if (this.pos === before) {
          this.next();
        }
      }

      if (this.peek().kind === "comma") {
        this.next();
      } else if (this.peek().kind !== "rparen") {
        if (this.peek().kind === "eof") {
          incomplete = true;
          break;
        }
      }
    }

    if (this.peek().kind === "rparen") this.next();
    else incomplete = true;

    return { kind: "call", callee, args, line, incomplete };
  }
}

/** Close unclosed strings/brackets/braces on a streaming JSON payload so partial trees render. */
function repairStreamingJson(raw: string): string {
  let inString = false;
  let escaped = false;
  const stack: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]!;
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{") stack.push("}");
    else if (ch === "[") stack.push("]");
    else if ((ch === "}" || ch === "]") && stack[stack.length - 1] === ch) stack.pop();
  }
  let patched = raw;
  if (inString) patched += '"';
  patched = patched.replace(/,\s*$/, "");
  while (stack.length) patched += stack.pop();
  return patched;
}

function validateElement(
  library: GenUILibrary,
  id: string,
  type: string,
  rawProps: Record<string, unknown>,
  errors: ParseError[],
  partial?: boolean,
): ElementNode | null {
  const def = library.get(type);
  if (!def) {
    errors.push({ message: `Unknown component "${type}"`, symbol: id });
    return null;
  }

  const shape = getObjectShape(def.props);
  const shapeKeys = Object.keys(shape);
  if (shapeKeys.length === 0) {
    const parsed = validateSchema(def.props, rawProps);
    if (parsed.ok) {
      return { kind: "element", id, type, props: (parsed.value ?? {}) as Record<string, unknown>, partial };
    }
    errors.push({ message: `${type}: ${parsed.error}`, symbol: id });
    return null;
  }

  // Per-field validation: keep valid props even if a trailing prop is incomplete mid-stream.
  const validated: Record<string, unknown> = {};
  for (const [key, fieldSchema] of Object.entries(shape)) {
    const res = validateSchema(fieldSchema, rawProps[key]);
    if (res.ok) {
      if (res.value !== undefined) validated[key] = res.value;
    } else if (!isOptionalSchema(fieldSchema)) {
      if (!partial) {
        errors.push({ message: `${type}.${key}: ${res.error}`, symbol: id });
      }
      // When partial mid-stream, still allow the node if it has a safe empty default or wait.
      if (rawProps[key] === undefined) return null;
    }
  }

  return { kind: "element", id, type, props: validated, partial };
}

function parseJsonTree(
  source: string,
  library: GenUILibrary,
): ParseResult {
  const errors: ParseError[] = [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(source);
  } catch {
    try {
      parsed = JSON.parse(repairStreamingJson(source));
    } catch (err) {
      return {
        root: null,
        symbols: {},
        unresolved: [],
        errors: [{ message: `Invalid JSON: ${(err as Error).message}` }],
        format: "json",
      };
    }
  }

  const convert = (node: unknown, path: string): unknown => {
    if (Array.isArray(node)) return node.map((item, idx) => convert(item, `${path}.${idx}`));
    if (typeof node !== "object" || node === null) return node;
    const rec = node as Record<string, unknown>;
    const type = typeof rec.type === "string" ? rec.type : typeof rec.component === "string" ? rec.component : null;
    if (type && library.get(type)) {
      const rawProps: Record<string, unknown> =
        typeof rec.props === "object" && rec.props !== null
          ? { ...(rec.props as Record<string, unknown>) }
          : { ...rec };
      delete rawProps.type;
      delete rawProps.component;
      if (rec.children !== undefined && rawProps.children === undefined) {
        rawProps.children = rec.children;
      }
      const resolvedProps: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(rawProps)) {
        resolvedProps[k] = convert(v, `${path}.${k}`);
      }
      return validateElement(library, path, type, resolvedProps, errors);
    }
    const plain: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rec)) plain[k] = convert(v, `${path}.${k}`);
    return plain;
  };

  const rootVal = convert(parsed, "root");
  return {
    root: isElementNode(rootVal) ? rootVal : null,
    symbols: rootVal !== undefined ? { root: rootVal } : {},
    unresolved: [],
    errors,
    format: "json",
  };
}

/**
 * Parse a streaming or complete OpenUI Lang (or JSON) response against a `GenUILibrary`.
 * Safe to call on every streamed chunk: never throws, handles forward references, and
 * emits `PendingNode` placeholders for symbols referenced before they finish streaming.
 */
export function parseOpenUI(response: string, library: GenUILibrary): ParseResult {
  const source = unwrapFences(response);
  if (!source) {
    return { root: null, symbols: {}, unresolved: [], errors: [], format: "empty" };
  }

  // Automatic JSON tree fallback when the response starts with `{`.
  if (source.startsWith("{")) {
    return parseJsonTree(source, library);
  }

  const tokens = tokenize(source);
  const parser = new OpenUIParser(tokens);
  const astMap = parser.parseStatements();
  const errors: ParseError[] = [...parser.errors];
  const unresolvedSet = new Set<string>();
  const cache = new Map<string, unknown>();
  const visiting = new Set<string>();

  const evalExpr = (expr: AstExpr, id: string): unknown => {
    switch (expr.kind) {
      case "literal":
        return expr.value;

      case "ref": {
        if (cache.has(expr.name)) return cache.get(expr.name);
        if (visiting.has(expr.name)) {
          errors.push({ message: `Cyclic reference "${expr.name}"`, line: expr.line, symbol: expr.name });
          return undefined;
        }
        const target = astMap.get(expr.name);
        if (!target) {
          unresolvedSet.add(expr.name);
          const pending: PendingNode = { kind: "pending", id: expr.name };
          return pending;
        }
        visiting.add(expr.name);
        const value = evalExpr(target, expr.name);
        visiting.delete(expr.name);
        cache.set(expr.name, value);
        return value;
      }

      case "array":
        return expr.items
          .map((item, idx) => evalExpr(item, `${id}.${idx}`))
          .filter((v) => v !== undefined);

      case "object": {
        const obj: Record<string, unknown> = {};
        for (const entry of expr.entries) {
          const v = evalExpr(entry.value, `${id}.${entry.key}`);
          if (v !== undefined) obj[entry.key] = v;
        }
        return obj;
      }

      case "call": {
        const def = library.get(expr.callee);
        if (!def) {
          errors.push({ message: `Unknown component "${expr.callee}"`, line: expr.line, symbol: id });
          return null;
        }
        const rawProps: Record<string, unknown> = {};
        // Single plain-object argument shorthand: `Card({ title: "Hi" })`
        if (
          expr.args.length === 1 &&
          !expr.args[0]!.name &&
          expr.args[0]!.value.kind === "object" &&
          def.propOrder.length > 0 &&
          !(def.propOrder[0] && getObjectShape(def.props)[def.propOrder[0]!] &&
            isPlainObjectField(def, def.propOrder[0]!))
        ) {
          const objVal = evalExpr(expr.args[0]!.value, id);
          if (typeof objVal === "object" && objVal !== null && !Array.isArray(objVal)) {
            Object.assign(rawProps, objVal);
          }
        } else {
          let posIdx = 0;
          for (const arg of expr.args) {
            if (arg.name) {
              rawProps[arg.name] = evalExpr(arg.value, `${id}.${arg.name}`);
            } else {
              const key = def.propOrder[posIdx++];
              if (key) rawProps[key] = evalExpr(arg.value, `${id}.${key}`);
            }
          }
        }
        return validateElement(library, id, expr.callee, rawProps, errors, expr.incomplete);
      }
    }
  };

  const symbols: Record<string, unknown> = {};
  for (const [name, ast] of astMap) {
    if (cache.has(name)) {
      symbols[name] = cache.get(name);
      continue;
    }
    visiting.add(name);
    const val = evalExpr(ast, name);
    visiting.delete(name);
    cache.set(name, val);
    symbols[name] = val;
  }

  let root: ElementNode | null = null;
  if (isElementNode(symbols.root)) {
    root = symbols.root;
  } else {
    // Fallback: first symbol matching `library.root`, or first element symbol.
    for (const val of Object.values(symbols)) {
      if (isElementNode(val) && val.type === library.root) {
        root = val;
        break;
      }
    }
    if (!root) {
      for (const val of Object.values(symbols)) {
        if (isElementNode(val)) {
          root = val;
          break;
        }
      }
    }
  }

  return {
    root,
    symbols,
    unresolved: [...unresolvedSet],
    errors,
    format: "openui",
  };
}

function isPlainObjectField(def: ReturnType<GenUILibrary["get"]>, key: string): boolean {
  if (!def) return false;
  const field = getObjectShape(def.props)[key];
  if (!field || !("_ashlarSchema" in field)) return false;
  return field.kind === "object" || field.kind === "record";
}

export type GenUIBlock =
  | { kind: "text"; id: string; text: string }
  | { kind: "ui"; id: string; code: string; complete: boolean };

const FENCE_OPEN = /^```([A-Za-z0-9_-]*)[ \t]*$/;
const FENCE_CLOSE = /^```[ \t]*$/;

/** True when an unfenced message is pure OpenUI Lang or a JSON UI tree. */
function looksLikePureUI(trimmed: string, library?: GenUILibrary): boolean {
  if (!trimmed) return false;
  if (trimmed.startsWith("{") && /"(?:type|component)"\s*:/.test(trimmed)) return true;
  // First non-comment line starts with `root = ...` or `ident = Component(...)`
  const firstCode = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l !== "" && !l.startsWith("//") && !l.startsWith("#"));
  if (!firstCode) return false;
  const assign = firstCode.match(/^([A-Za-z_$][\w$-]*)\s*=\s*([A-Za-z_$][\w$-]*)\s*\(/);
  if (assign) {
    if (assign[1] === "root") return true;
    if (library && library.get(assign[2]!)) return true;
  }
  const bareCall = firstCode.match(/^([A-Za-z_$][\w$-]*)\s*\(/);
  if (bareCall && library && library.get(bareCall[1]!)) return true;
  return false;
}

/**
 * Splits a streaming assistant message into ordered prose (`text`) and Generative UI (`ui`) blocks.
 * - Pure OpenUI Lang (or JSON UI tree) without fences returns a single `ui` block.
 * - Mixed messages extract ```` ```openui ```` / ```` ```openui-lang ```` / ```` ```genui ````
 *   fenced blocks (including unclosed trailing fences while streaming) while keeping normal
 *   markdown prose and other code fences (e.g. ```` ```ts ````) in `text` blocks.
 */
export function splitGenUIBlocks(content: string, library?: GenUILibrary): GenUIBlock[] {
  const trimmed = content.trim();
  if (!trimmed) return [];

  // Check if any UI fence exists; if not and the whole message is pure UI, emit one UI block.
  const hasFence = /^```/m.test(content);
  if (!hasFence && looksLikePureUI(trimmed, library)) {
    return [{ kind: "ui", id: "ui-0", code: trimmed, complete: true }];
  }

  const lines = content.split(/\r?\n/);
  const blocks: GenUIBlock[] = [];
  let textBuf: string[] = [];
  let uiIndex = 0;
  let textIndex = 0;

  const flushText = () => {
    const joined = textBuf.join("\n").trim();
    textBuf = [];
    if (joined) blocks.push({ kind: "text", id: `text-${textIndex++}`, text: joined });
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    const openMatch = line.trim().match(FENCE_OPEN);
    if (openMatch) {
      const lang = (openMatch[1] ?? "").toLowerCase();
      const isExplicitUI = lang === "openui" || lang === "openui-lang" || lang === "genui";
      // Scan ahead until closing fence or EOF
      const body: string[] = [];
      let closed = false;
      let j = i + 1;
      while (j < lines.length) {
        if (FENCE_CLOSE.test(lines[j]!.trim())) {
          closed = true;
          break;
        }
        body.push(lines[j]!);
        j++;
      }
      const code = body.join("\n");
      const isJsonUI = lang === "json" && /"(?:type|component)"\s*:/.test(code);
      const isUnlabelledUI = lang === "" && looksLikePureUI(code.trim(), library);

      if (isExplicitUI || isJsonUI || isUnlabelledUI) {
        flushText();
        blocks.push({ kind: "ui", id: `ui-${uiIndex++}`, code, complete: closed });
        i = closed ? j + 1 : j;
        continue;
      }

      // Regular code fence (e.g. ```ts, ```bash): keep intact as prose
      textBuf.push(line);
      for (let k = i + 1; k <= (closed ? j : j - 1); k++) textBuf.push(lines[k]!);
      i = closed ? j + 1 : j;
      continue;
    }

    textBuf.push(line);
    i++;
  }

  flushText();
  return blocks;
}
