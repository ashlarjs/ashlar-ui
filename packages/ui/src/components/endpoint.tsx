import type { JSX } from "@solidjs/web";
import { For, Show, omit } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";
import { Badge } from "./badge";
import { CodeCopyButton } from "./code-block";
import { useLabels } from "./locale-provider";

/*
 * An HTTP method (or an event / query operation kind) as a coloured badge, and the method + path
 * bar an API page documents.
 *
 *   <MethodBadge method="post" />
 *   <Endpoint method="get" path="/projects/{projectId}/members" server="https://api.example.com/v1" />
 */

export type HttpMethod = "get" | "post" | "put" | "patch" | "delete" | "head" | "options";
/** Event and query operation kinds. Their colours stay apart from the HTTP ones. */
export type OperationKind = "send" | "receive" | "publish" | "subscribe" | "query" | "mutation" | "subscription";

export const methodBadgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center rounded-control-sm font-mono font-medium whitespace-nowrap uppercase icon-bold",
  {
    variants: {
      method: {
        get: "bg-success-subtle text-success-text inset-ring inset-ring-success-border",
        post: "bg-info-subtle text-info-text inset-ring inset-ring-info-border",
        put: "bg-warning-subtle text-warning-text inset-ring inset-ring-warning-border",
        patch: "bg-tag-purple-fill text-tag-purple-text",
        delete: "bg-destructive-subtle text-destructive-text inset-ring inset-ring-destructive-border",
        head: "bg-tag-gray-fill text-tag-gray-text",
        options: "bg-tag-gray-fill text-tag-gray-text",
        // Outgoing and writes in orange, incoming streams in pink, reads in brown.
        send: "bg-tag-orange-fill text-tag-orange-text",
        publish: "bg-tag-orange-fill text-tag-orange-text",
        mutation: "bg-tag-orange-fill text-tag-orange-text",
        receive: "bg-tag-pink-fill text-tag-pink-text",
        subscribe: "bg-tag-pink-fill text-tag-pink-text",
        subscription: "bg-tag-pink-fill text-tag-pink-text",
        query: "bg-tag-brown-fill text-tag-brown-text",
      },
      size: {
        default: "h-6 min-w-11 px-1.5 text-ui-xs",
        // Sidebar rows: short names, one width, so the labels after them line up.
        sm: "h-4.5 w-10 px-1 text-ui-2xs",
      },
    },
    defaultVariants: { method: "get", size: "default" },
  },
);

const METHODS = ["get", "post", "put", "patch", "delete", "head", "options", "send", "receive", "publish", "subscribe", "query", "mutation", "subscription"];
/** Short forms for the small size; the full name stays for screen readers. */
const SHORT: Partial<Record<string, string>> = { delete: "del", options: "opt", receive: "recv", publish: "pub", subscribe: "sub", subscription: "sub", mutation: "mut" };

export type MethodBadgeProps = Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> &
  Omit<VariantProps<typeof methodBadgeVariants>, "method"> & {
    /** Case-insensitive. Unknown methods show their name in the neutral colour. */
    method: HttpMethod | OperationKind | (string & {});
  };

export function MethodBadge(props: MethodBadgeProps) {
  const rest = omit(props, "class", "method", "size");
  const name = () => props.method.toLowerCase();
  const short = () => (props.size === "sm" ? SHORT[name()] : undefined);
  return (
    <span
      data-slot="method-badge"
      data-method={name()}
      class={cn(methodBadgeVariants({ method: METHODS.includes(name()) ? (name() as HttpMethod) : "head", size: props.size }), props.class)}
      {...rest}
    >
      <Show when={short()} fallback={name()}>
        <span aria-hidden="true">{short()}</span>
        <span class="sr-only">{name()}</span>
      </Show>
    </span>
  );
}

/** A path with its `{id}` and `:id` segments set apart. */
export function EndpointPath(props: Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> & { path: string }) {
  const rest = omit(props, "path");
  return (
    <span data-slot="endpoint-path" dir="ltr" {...rest}>
      <For each={props.path.split(/(\{[^}]+\}|:[A-Za-z_]\w*)/g)}>
        {(part, i) => (
          <>
            {i() % 2 === 1 ? (
              <span data-slot="endpoint-param" class="font-medium text-foreground underline decoration-foreground/30 decoration-dotted underline-offset-3">
                {part}
              </span>
            ) : (
              part
            )}
          </>
        )}
      </For>
    </span>
  );
}

/** `server` and `path` with exactly one `/` between them. */
export function joinEndpoint(server: string | undefined, path: string) {
  if (!server) return path;
  const base = server.replace(/\/+$/, "");
  return path.startsWith("/") ? `${base}${path}` : `${base}/${path}`;
}

export type EndpointProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> & {
  method: HttpMethod | OperationKind | (string & {});
  /** The path, or any address or signature. One that doesn't start with `/` is joined to `server` with one. */
  path: string;
  /** Base URL shown before the path (hidden when the bar is narrow); the copy button copies both. */
  server?: string;
  /** What the copy button copies. Defaults to `server` + `path`. */
  copyValue?: string;
  /** Strikes the path through and adds a "Deprecated" badge. */
  deprecated?: boolean;
  /** Show the copy button. Default true. */
  copyable?: boolean;
};

/** The method and path bar at the top of an API reference entry. */
export function Endpoint(props: EndpointProps) {
  const labels = useLabels("endpoint");
  const rest = omit(props, "class", "method", "path", "server", "copyValue", "deprecated", "copyable");
  const url = () => joinEndpoint(props.server, props.path);
  return (
    <div
      data-slot="endpoint"
      data-deprecated={props.deprecated ? "" : undefined}
      class={cn("@container/endpoint frame-lg frame-p-1.5 flex min-w-0 items-center gap-2.5 border border-border bg-card text-card-foreground shadow-raised", props.class)}
      {...rest}
    >
      <MethodBadge method={props.method} class="rounded-inner" />
      <code dir="ltr" title={url()} class="flex min-w-0 flex-1 font-mono text-ui-sm leading-6 whitespace-nowrap">
        <Show when={props.server}>
          <span data-slot="endpoint-server" class="min-w-0 shrink-100 truncate text-muted-foreground @max-md/endpoint:hidden">
            {props.server!.replace(/\/+$/, "")}
            {props.path.startsWith("/") ? "" : "/"}
          </span>
        </Show>
        <EndpointPath path={props.path} class={cn("min-w-0 truncate", props.deprecated && "line-through decoration-muted-foreground")} />
      </code>
      <Show when={props.deprecated}>
        <Badge size="sm" variant="warning-soft" class="rounded-inner">
          {labels().deprecated}
        </Badge>
      </Show>
      <Show when={props.copyable !== false}>
        <CodeCopyButton value={props.copyValue ?? url()} label={labels().copyUrl} class="-my-0.5 rounded-inner" />
      </Show>
    </div>
  );
}
