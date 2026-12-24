import { cn } from "../lib/utils";
import { Textarea } from "./textarea";
import { Input } from "./input";
import { Button } from "./button";
import { createSignal, createMemo, Show, For } from "solid-js";

export type MailContact = { id: string; name: string; email: string; role?: string };
export type MailLinkMeta = {
  url: string;
  label?: string;
  domain?: string;
  brand?: "calendar" | "docs" | "drive" | "github" | "figma" | "web";
};
export type MailComposeLabels = {
  to: string;
  toPlaceholder: string;
  subject: string;
  subjectPlaceholder: string;
  bodyPlaceholder: string;
  drafting: string;
  ready: string;
  send: string;
  stop: string;
  editBody: string;
  previewBody: string;
  removeRecipient: string;
  noContacts: string;
  fillVariable: string;
  unresolvedCount: (count: number) => string;
};
export type MailComposeProps = {
  /** Classes for the root element. */
  class?: string;
  contacts: MailContact[];
  recipients: MailContact[];
  subject: string;
  body: string;
  variables: Record<string, string>;
  links?: MailLinkMeta[];
  streaming?: boolean;
  labels: MailComposeLabels;
  onRecipientsChange: (next: MailContact[]) => void;
  onSubjectChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  onVariableChange: (key: string, value: string) => void;
  onSend: () => void;
  onStop?: () => void;
};

type Seg =
  | { kind: "text"; value: string }
  | { kind: "var"; key: string }
  | { kind: "link"; label: string; url: string };
const TOKEN_RE = /(\{[a-zA-Z0-9_.-]+\}|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>)]+)/g;

function parseBody(text: string): Seg[] {
  const out: Seg[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push({ kind: "text", value: text.slice(last, idx) });
    const tok = m[0];
    if (tok.startsWith("{") && tok.endsWith("}")) {
      out.push({ kind: "var", key: tok.slice(1, -1) });
    } else if (tok.startsWith("[")) {
      const sep = tok.indexOf("](");
      out.push({ kind: "link", label: tok.slice(1, sep), url: tok.slice(sep + 2, -1) });
    } else {
      out.push({ kind: "link", label: "", url: tok });
    }
    last = idx + tok.length;
  }
  if (last < text.length) out.push({ kind: "text", value: text.slice(last) });
  return out;
}

function domainOf(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0] ?? url;
}

function brandOf(url: string, meta?: MailLinkMeta): NonNullable<MailLinkMeta["brand"]> {
  if (meta?.brand) return meta.brand;
  const d = domainOf(url).toLowerCase();
  if (d.includes("github")) return "github";
  if (d.includes("figma")) return "figma";
  if (d.includes("cal") || d.includes("meet")) return "calendar";
  if (d.includes("docs") || d.includes("notion")) return "docs";
  if (d.includes("drive")) return "drive";
  return "web";
}

function LinkLogo(p: { brand: NonNullable<MailLinkMeta["brand"]> }) {
  const d = () => {
    switch (p.brand) {
      case "calendar":
        return "M3 4.5h10v8.5H3V4.5Zm2-2v2m6-2v2M3 7.5h10";
      case "docs":
        return "M4 2.5h5.5L12.5 5.5v8H4v-11Zm2 5h4.5M6 10h4.5";
      case "drive":
        return "M5.5 3h5l3 5.5-2.5 4.5h-6L2.5 8.5 5.5 3Z";
      case "github":
        return "M8 2.5a5.5 5.5 0 0 0-1.7 10.7v-1.7c-1.5.3-2-.7-2-.7-.3-.7-.7-.9-.7-.9-.6-.4 0-.4 0-.4.7 0 1 .7 1 .7.6 1 1.6.7 2 .5 0-.4.2-.7.4-.9-1.3-.1-2.6-.7-2.6-2.9 0-.6.2-1.1.6-1.5-.1-.2-.3-.8.1-1.6 0 0 .5-.2 1.6.6a5.4 5.4 0 0 1 2.9 0c1.1-.8 1.6-.6 1.6-.6.4.8.2 1.4.1 1.6.4.4.6.9.6 1.5 0 2.2-1.3 2.8-2.6 2.9.2.2.4.6.4 1.2v1.8A5.5 5.5 0 0 0 8 2.5Z";
      case "figma":
        return "M6 2.5h2v3H6a1.5 1.5 0 0 1 0-3Zm2 0h2a1.5 1.5 0 0 1 0 3H8v-3Zm0 3h2a1.5 1.5 0 1 1 0 3H8v-3Zm-2 0h2v3H6a1.5 1.5 0 0 1 0-3Zm0 3h2v2a1.5 1.5 0 1 1-2-2Z";
      default:
        return "M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2.8 8h10.4M8 2.5c1.5 1.5 1.5 9.5 0 11";
    }
  };
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.3"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      class="h-3.5 w-3.5 shrink-0 text-muted-foreground"
    >
      <path d={d()} />
    </svg>
  );
}

export function MailCompose(props: MailComposeProps) {
  const [query, setQuery] = createSignal("");
  const [pickerOpen, setPickerOpen] = createSignal(false);
  const [activeIdx, setActiveIdx] = createSignal(0);
  const [editMode, setEditMode] = createSignal(false);
  const [editingVar, setEditingVar] = createSignal<string | null>(null);

  const segments = createMemo(() => parseBody(props.body));
  const linkMap = createMemo(() => new Map((props.links ?? []).map((l) => [l.url, l])));
  const unresolvedCount = createMemo(() => {
    const missing = new Set<string>();
    for (const s of segments())
      if (s.kind === "var" && !(props.variables[s.key] ?? "").trim()) missing.add(s.key);
    return missing.size;
  });
  const matches = createMemo(() => {
    const taken = new Set(props.recipients.map((r) => r.id));
    const q = query().trim().toLowerCase();
    return props.contacts.filter(
      (c) =>
        !taken.has(c.id) &&
        (!q ||
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          (c.role ?? "").toLowerCase().includes(q)),
    );
  });
  const canSend = createMemo(
    () => !props.streaming && props.recipients.length > 0 && props.subject.trim().length > 0,
  );

  const addRecipient = (c: MailContact) => {
    props.onRecipientsChange([...props.recipients, c]);
    setQuery("");
    setActiveIdx(0);
    setPickerOpen(false);
  };
  const removeRecipient = (id: string) =>
    props.onRecipientsChange(props.recipients.filter((r) => r.id !== id));
  const onToKeyDown = (e: KeyboardEvent) => {
    const list = matches();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setPickerOpen(true);
      if (list.length) setActiveIdx((i) => (i + 1) % list.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (list.length) setActiveIdx((i) => (i - 1 + list.length) % list.length);
    } else if (e.key === "Enter" && pickerOpen()) {
      const hit = list[activeIdx()];
      if (hit) {
        e.preventDefault();
        addRecipient(hit);
      }
    } else if (e.key === "Escape") {
      setPickerOpen(false);
    } else if (e.key === "Backspace" && !query() && props.recipients.length > 0) {
      const last = props.recipients[props.recipients.length - 1];
      if (last) removeRecipient(last.id);
    }
  };

  return (
    <section
      data-slot="mail-compose"
      data-visualization=""
      class={cn(
        "w-full rounded-xl border border-border/60 bg-card shadow-sm text-foreground",
        props.class,
      )}
    >
      <header class="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3.5 py-2">
        <div class="flex items-center gap-2 text-ui-sm">
          <Show
            when={props.streaming}
            fallback={
              <span class={unresolvedCount() === 0 ? "text-success-text" : "text-muted-foreground"}>
                {unresolvedCount() === 0
                  ? props.labels.ready
                  : props.labels.unresolvedCount(unresolvedCount())}
              </span>
            }
          >
            <span
              class="h-2 w-2 rounded-full bg-primary animate-pulse motion-reduce:animate-none"
              aria-hidden="true"
            />
            <span class="text-muted-foreground">{props.labels.drafting}</span>
          </Show>
        </div>
        <div class="flex items-center gap-2">
          <Show when={props.streaming && props.onStop}>
            <Button
              size="sm"
              variant="outline"
              type="button"
              onClick={() => props.onStop?.()}
              class="text-destructive-text"
            >
              {props.labels.stop}
            </Button>
          </Show>
          <Button
            size="sm"
            variant="outline"
            type="button"
            aria-pressed={editMode() ? "true" : "false"}
            onClick={() => setEditMode((v) => !v)}
          >
            {editMode() ? props.labels.previewBody : props.labels.editBody}
          </Button>
        </div>
      </header>

      <div class="relative flex flex-wrap items-center gap-1.5 border-b border-border px-3.5 py-2">
        <span class="w-14 shrink-0 text-ui-sm text-muted-foreground">{props.labels.to}</span>
        <div class="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          <For each={props.recipients}>
            {(r) => (
              <span class="inline-flex items-center gap-1 rounded-md border border-border bg-muted px-2 py-0.5 text-ui-sm text-foreground">
                <span class="truncate max-w-40" title={r.email}>
                  {r.name}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  aria-label={`${props.labels.removeRecipient} ${r.name}`}
                  onClick={() => removeRecipient(r.id)}
                  class="hover:text-destructive-text"
                >
                  ×
                </Button>
              </span>
            )}
          </For>
          <Input
            size="sm"
            type="text"
            value={query()}
            placeholder={props.labels.toPlaceholder}
            aria-label={props.labels.toPlaceholder}
            role="combobox"
            aria-expanded={pickerOpen() ? "true" : "false"}
            aria-autocomplete="list"
            onFocus={() => {
              setPickerOpen(true);
              setActiveIdx(0);
            }}
            onBlur={() => setTimeout(() => setPickerOpen(false), 120)}
            onInput={(e) => {
              setQuery(e.currentTarget.value);
              setPickerOpen(true);
              setActiveIdx(0);
            }}
            onKeyDown={onToKeyDown}
            class="min-w-28 flex-1"
          />
        </div>
        <Show when={pickerOpen()}>
          <div
            role="listbox"
            class="absolute left-3.5 right-3.5 top-full z-20 mt-1 max-h-48 overflow-auto rounded-lg border border-border bg-card p-1 shadow-sm"
          >
            <Show
              when={matches().length > 0}
              fallback={
                <div class="px-2.5 py-2 text-ui-sm text-muted-foreground">
                  {props.labels.noContacts}
                </div>
              }
            >
              <For each={matches()}>
                {(c, i) => (
                  <button
                    type="button"
                    role="option"
                    aria-selected={activeIdx() === i() ? "true" : "false"}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      addRecipient(c);
                    }}
                    onMouseEnter={() => setActiveIdx(i())}
                    class={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-ui-sm outline-none focus-key:underline ${activeIdx() === i() ? "bg-muted text-foreground" : "text-foreground"}`}
                  >
                    <span class="truncate font-medium">{c.name}</span>
                    <span class="truncate text-muted-foreground">
                      {c.role ? `${c.role} · ${c.email}` : c.email}
                    </span>
                  </button>
                )}
              </For>
            </Show>
          </div>
        </Show>
      </div>

      <label class="flex items-center gap-1.5 border-b border-border px-3.5 py-2">
        <span class="w-14 shrink-0 text-ui-sm text-muted-foreground">{props.labels.subject}</span>
        <Input
          size="sm"
          type="text"
          value={props.subject}
          placeholder={props.labels.subjectPlaceholder}
          aria-label={props.labels.subjectPlaceholder}
          onInput={(e) => props.onSubjectChange(e.currentTarget.value)}
          class="min-w-0 flex-1"
        />
      </label>

      <div class="px-3.5 py-3">
        <Show
          when={editMode()}
          fallback={
            <div class="min-h-36 whitespace-pre-wrap text-ui leading-relaxed text-foreground">
              <For each={segments()}>
                {(seg) => {
                  if (seg.kind === "text") return <span>{seg.value}</span>;
                  if (seg.kind === "var") {
                    const val = () => props.variables[seg.key] ?? "";
                    const filled = () => val().trim().length > 0;
                    return (
                      <Show
                        when={editingVar() === seg.key}
                        fallback={
                          <Button
                            size="sm"
                            variant="ghost"
                            type="button"
                            onClick={() => setEditingVar(seg.key)}
                            title={props.labels.fillVariable}
                            class={`mx-0.5 inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-ui-sm align-baseline outline-none focus-key:underline ${filled() ? "border-border bg-muted text-foreground" : "border-border bg-primary/10 text-foreground"}`}
                          >
                            <span
                              class={`h-1.5 w-1.5 rounded-full ${filled() ? "bg-current text-success-text" : "bg-primary"}`}
                              aria-hidden="true"
                            />
                            <span>{filled() ? val() : `{${seg.key}}`}</span>
                          </Button>
                        }
                      >
                        <Input
                          size="sm"
                          type="text"
                          autofocus
                          value={val()}
                          placeholder={seg.key}
                          aria-label={`${props.labels.fillVariable}: ${seg.key}`}
                          style={{ width: `${Math.max(val().length, seg.key.length, 4) + 3}ch` }}
                          onInput={(e) => props.onVariableChange(seg.key, e.currentTarget.value)}
                          onBlur={() => setEditingVar(null)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === "Escape") {
                              e.preventDefault();
                              setEditingVar(null);
                            }
                          }}
                          class="mx-0.5 max-w-full"
                        />
                      </Show>
                    );
                  }
                  const meta = () => linkMap().get(seg.url);
                  const title = () =>
                    seg.label || meta()?.label || meta()?.domain || domainOf(seg.url);
                  return (
                    <a
                      href={/^https?:\/\//i.test(seg.url) ? seg.url : undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="mx-0.5 inline-flex items-center gap-1 rounded-md border border-border bg-muted px-1.5 py-0.5 text-ui-sm text-foreground align-baseline outline-none focus-key:underline"
                    >
                      <LinkLogo brand={brandOf(seg.url, meta())} />
                      <span>{title()}</span>
                    </a>
                  );
                }}
              </For>
              <Show when={props.streaming}>
                <span
                  class="ml-0.5 inline-block h-4 w-0.5 align-middle bg-primary animate-pulse motion-reduce:animate-none"
                  aria-hidden="true"
                />
              </Show>
            </div>
          }
        >
          <Textarea
            rows={7}
            value={props.body}
            placeholder={props.labels.bodyPlaceholder}
            aria-label={props.labels.bodyPlaceholder}
            onInput={(e) => props.onBodyChange(e.currentTarget.value)}
            class="w-full resize-y rounded-lg border border-border bg-muted p-2.5 text-ui leading-relaxed text-foreground placeholder:text-muted-foreground outline-none focus-key:underline"
          />
        </Show>
      </div>

      <footer class="flex items-center justify-end gap-2 border-t border-border px-3.5 py-2">
        <Button
          size="sm"
          variant="default"
          type="button"
          disabled={!canSend()}
          aria-disabled={canSend() ? "false" : "true"}
          onClick={() => props.onSend()}
        >
          {props.labels.send}
        </Button>
      </footer>
    </section>
  );
}
