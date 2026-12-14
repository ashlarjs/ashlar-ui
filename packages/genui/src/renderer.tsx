/*
 * Fine-grained SolidJS 2 streaming Generative UI renderer.
 * Parses OpenUI Lang (or JSON) reactively, isolates each node in an ErrorBoundary,
 * renders quiet placeholders for unresolved streaming refs, and routes user actions
 * back to the host via `onAction`.
 */
import type { JSX } from "@solidjs/web";
import {
  createContext,
  createMemo,
  createSignal,
  Errored,
  For,
  omit,
  Show,
  useContext,
} from "solid-js";
import { cn } from "@ashlar-ui/ui/lib/utils";
import type { GenUIAction, GenUILibrary } from "./library";
import { parseOpenUI, type ParseResult } from "./parser";
import { isElementNode, isPendingNode, type ElementNode, type PendingNode } from "./schema";

export type GenUIContextValue = {
  library: () => GenUILibrary;
  isStreaming: () => boolean;
  sendAction: (action: GenUIAction) => void;
  formValues: () => Record<string, unknown>;
  setFormValue: (name: string, value: unknown) => void;
  renderNode: (value: unknown) => JSX.Element;
};

const GenUIContext = createContext<GenUIContextValue>();

/** Access the surrounding `<GenUIRenderer>` context inside custom catalog components. */
export function useGenUI(): GenUIContextValue {
  const ctx = useContext(GenUIContext);
  if (!ctx) throw new Error("useGenUI must be called inside <GenUIRenderer>");
  return ctx;
}

export type GenUIRendererProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Component catalog created with `createLibrary`. */
  library: GenUILibrary;
  /** Raw LLM response string in OpenUI Lang (or JSON). Can update on every streamed chunk. */
  response: string;
  /** True while tokens are still arriving; enables streaming placeholders for forward refs. */
  isStreaming?: boolean;
  /** Host callback invoked when a generated button, form, or interactive control triggers an action. */
  onAction?: (action: GenUIAction) => void;
  /** Optional callback receiving parse diagnostics whenever `response` updates. */
  onParse?: (result: ParseResult) => void;
  /** Rendered while `response` has no root element yet. */
  empty?: JSX.Element;
  /** Custom fallback for unresolved forward references while streaming. */
  pendingFallback?: (node: PendingNode) => JSX.Element;
  /** Custom error fallback when an individual component fails to render. */
  errorFallback?: (error: unknown, node: ElementNode) => JSX.Element;
};

function DefaultPending(props: { id: string }) {
  return (
    <div
      data-slot="genui-pending"
      data-symbol={props.id}
      role="status"
      aria-label={`Loading ${props.id}`}
      class="flex h-14 w-full items-center gap-3 rounded-xl border border-border/60 bg-secondary/40 px-4"
    >
      <span class="size-2.5 animate-pulse rounded-full bg-muted-foreground/40 motion-reduce:animate-none" />
      <span class="h-3 w-28 animate-pulse rounded-full bg-muted-foreground/20 motion-reduce:animate-none" />
    </div>
  );
}

function DefaultNodeError(props: { node: ElementNode; error: unknown }) {
  const detail = () => (props.error instanceof Error ? props.error.message : String(props.error));
  return (
    <div
      data-slot="genui-node-error"
      class="rounded-xl border border-destructive-border bg-destructive-subtle px-3.5 py-2.5 text-ui-sm text-destructive-text"
    >
      <span class="font-medium">{props.node.type}</span>: {detail()}
    </div>
  );
}

/**
 * Renders a streaming OpenUI Lang (or JSON) response using the given `GenUILibrary`.
 * Safe by default: only registered library components can mount, never raw HTML or scripts.
 */
export function GenUIRenderer(props: GenUIRendererProps) {
  const rest = omit(
    props,
    "library",
    "response",
    "isStreaming",
    "onAction",
    "onParse",
    "empty",
    "pendingFallback",
    "errorFallback",
    "class",
  );

  const [formValues, setFormValues] = createSignal<Record<string, unknown>>({});

  const parsed = createMemo(() => {
    const result = parseOpenUI(props.response, props.library);
    props.onParse?.(result);
    return result;
  });

  const isStreaming = () => Boolean(props.isStreaming);

  const setFormValue = (name: string, value: unknown) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const sendAction = (action: GenUIAction) => {
    const currentForm = formValues();
    props.onAction?.({
      ...action,
      formValues: Object.keys(currentForm).length ? { ...currentForm } : action.formValues,
    });
  };

  const renderElement = (node: ElementNode): JSX.Element => {
    const def = props.library.get(node.type);
    if (!def) return null;
    return (
      <Errored
        fallback={(err) =>
          props.errorFallback ? props.errorFallback(err(), node) : <DefaultNodeError node={node} error={err()} />
        }
      >
        {(() =>
          def.component({
            props: node.props,
            id: node.id,
            renderNode,
            isStreaming,
            sendAction,
            formValues,
            setFormValue,
          }))()}
      </Errored>
    );
  };

  const renderSingle = (value: unknown): JSX.Element => {
    if (value === null || value === undefined || typeof value === "boolean") return null;
    if (typeof value === "string" || typeof value === "number") return value;
    if (isPendingNode(value)) {
      return (
        <Show when={isStreaming()}>
          {props.pendingFallback ? props.pendingFallback(value) : <DefaultPending id={value.id} />}
        </Show>
      );
    }
    if (isElementNode(value)) return renderElement(value);
    return null;
  };

  const renderNode = (value: unknown): JSX.Element => {
    if (Array.isArray(value)) {
      return <For each={value}>{(item) => renderSingle(item)}</For>;
    }
    return renderSingle(value);
  };

  const ctx: GenUIContextValue = {
    library: () => props.library,
    isStreaming,
    sendAction,
    formValues,
    setFormValue,
    renderNode,
  };

  return (
    <GenUIContext value={ctx}>
      <div
        data-slot="genui-renderer"
        data-streaming={isStreaming() ? "" : undefined}
        class={cn("flex w-full min-w-0 flex-col gap-4 text-foreground", props.class)}
        {...rest}
      >
        <Show
          when={parsed().root}
          keyed
          fallback={
            <Show when={isStreaming()} fallback={props.empty ?? null}>
              <DefaultPending id={props.library.root} />
            </Show>
          }
        >
          {(rootNode) => renderElement(rootNode)}
        </Show>
      </div>
    </GenUIContext>
  );
}
