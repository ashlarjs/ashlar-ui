// Decides at generate time whether an example's preview is only trigger buttons, so the studio can
// group those examples in the server-rendered page instead of measuring them after load (which
// showed every example as its own tab until the measurement finished).
//
// Trigger-only: everything the example renders on the page is a Button or a *Trigger, at most one
// plain element (div/span) deep. Overlay parts that stay hidden until opened (*Content, *Portal,
// CommandDialog) are skipped. Anything else — text, other components, unknown expressions — means no.

import { createRequire } from "node:module";
import path from "node:path";

// apps/docs pins TypeScript 7 (no JS API, and no types for it); the workspace root has the 5.x
// compiler API, loaded here untyped.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ts: any = createRequire(path.resolve(import.meta.dirname, "../../../package.json"))("typescript");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Node = any;

/** Roots that render nothing themselves: their children are what shows. */
const TRANSPARENT = /^(Dialog|AlertDialog|Popover|Sheet|Drawer|BottomSheet|Menu|DropdownMenu|Tooltip|HoverCard|Glance|PreviewLink|MorphingModal|PopoverMorph|Show|For|Index|Fragment)$|Provider$/;
/** Hidden until opened. */
const HIDDEN = /(Content|Portal)$|^CommandDialog$/;
const LEAF = /^Button$|Trigger$/;

type Verdict = boolean;

export function isTriggerOnlySource(source: string): Verdict {
  const file = ts.createSourceFile("x.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const root = defaultReturn(file);
  if (!root) return false;
  let leaves = 0;
  // depth: plain wrappers passed through so far (at most one).
  const visit = (node: Node, depth: number): boolean => {
    if (ts.isParenthesizedExpression(node)) return visit(node.expression, depth);
    if (ts.isJsxFragment(node)) return node.children.every((c: Node) => visit(c, depth));
    if (ts.isJsxText(node)) return node.text.trim() === "";
    if (ts.isJsxExpression(node)) return !node.expression || jsxIn(node.expression).every((j: Node) => visit(j, depth));
    if (ts.isConditionalExpression(node)) return visit(node.whenTrue, depth) && visit(node.whenFalse, depth);
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxElement(node)) {
      const opening = ts.isJsxElement(node) ? node.openingElement : node;
      const name = opening.tagName.getText();
      const children = ts.isJsxElement(node) ? [...node.children] : [];
      if (HIDDEN.test(name)) return true;
      if (LEAF.test(name)) return ++leaves > 0;
      if (TRANSPARENT.test(name)) return children.every((c: Node) => visit(c, depth));
      if (/^[a-z]/.test(name) && depth === 0) return children.every((c: Node) => visit(c, depth + 1));
      return false;
    }
    return false;
  };
  return visit(root, 0) && leaves > 0;
}

/** JSX produced inside an expression: `{items.map((i) => <Button …/>)}`, `{a && <X/>}`, `{c ? <A/> : <B/>}`. */
function jsxIn(expr: Node): Node[] {
  const found: Node[] = [];
  const walk = (n: Node) => {
    if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n) || ts.isJsxFragment(n)) return void found.push(n);
    n.forEachChild(walk);
  };
  walk(expr);
  // An expression with no JSX (a string, a number) renders text: not a trigger.
  return found.length ? found : [expr];
}

/** The JSX the default export returns. */
function defaultReturn(file: Node): Node | undefined {
  let fn: Node | undefined;
  for (const s of file.statements) {
    if (ts.isFunctionDeclaration(s) && s.modifiers?.some((m: Node) => m.kind === ts.SyntaxKind.DefaultKeyword)) fn = s;
    if (ts.isExportAssignment(s)) fn = s.expression;
  }
  if (!fn) return;
  if (ts.isArrowFunction(fn) && !ts.isBlock(fn.body)) return fn.body;
  let ret: Node | undefined;
  const walk = (n: Node) => {
    if (ret) return;
    // Only the component's own return, not one inside a nested function.
    if (n !== fn && (ts.isFunctionLike(n))) return;
    if (ts.isReturnStatement(n) && n.expression) ret = n.expression;
    else n.forEachChild(walk);
  };
  walk(fn);
  return ret;
}
