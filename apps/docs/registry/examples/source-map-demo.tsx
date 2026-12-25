import { Button } from "@ashlar-ui/ui/components/button";
import { createMemo, createSignal } from "solid-js";
import { SourceMap, type SourceMapField } from "@ashlar-ui/ui/components/source-map";

function spanOf(doc: string, needle: string) {
  const start = doc.indexOf(needle);
  return start >= 0 ? { start, end: start + needle.length } : null;
}

const INVOICE_DOC =
  "Statement from Harbour Cloud Ltd. covering Q4 reserved compute capacity.\n" +
  "Amount due: HK$48,600.00 payable within Net 30 days of issue.\n" +
  "Service period runs through 2026-12-31 with automatic renewal unless cancelled.";

const INCIDENT_DOC =
  "Severity SEV-2 alert opened by on-call engineer Maya Lin at 08:42 UTC.\n" +
  "Root cause traced to connection pool exhaustion on read-replica-03.\n" +
  "Full recovery confirmed after 19 minutes with zero data loss.";

interface DocFixture {
  id: "invoice" | "incident";
  label: string;
  title: string;
  text: string;
  fields: readonly SourceMapField[];
}

const FIXTURES: readonly DocFixture[] = [
  {
    id: "invoice",
    label: "Vendor invoice",
    title: "invoice-2026-q4.txt",
    text: INVOICE_DOC,
    fields: [
      {
        id: "vendor",
        label: "Vendor",
        typeLabel: "Entity",
        value: "Harbour Cloud Ltd.",
        span: spanOf(INVOICE_DOC, "Harbour Cloud Ltd."),
        confidence: 0.99,
      },
      {
        id: "amount",
        label: "Amount due",
        typeLabel: "Currency",
        value: "HK$48,600.00",
        span: spanOf(INVOICE_DOC, "HK$48,600.00"),
        confidence: 0.98,
      },
      {
        id: "terms",
        label: "Payment terms",
        typeLabel: "Duration",
        value: "Net 30 days",
        span: spanOf(INVOICE_DOC, "Net 30 days"),
        confidence: 0.96,
      },
      {
        id: "endDate",
        label: "Service end",
        typeLabel: "Date",
        value: "2026-12-31",
        span: spanOf(INVOICE_DOC, "2026-12-31"),
        confidence: 0.99,
      },
      {
        id: "po",
        label: "Purchase order",
        typeLabel: "ID",
        value: null,
        span: null,
        note: "No PO reference appears in the statement.",
      },
      {
        id: "taxId",
        label: "Tax registration",
        typeLabel: "ID",
        value: null,
        span: null,
        note: "Omitted rather than inferred from vendor name.",
      },
    ],
  },
  {
    id: "incident",
    label: "Incident summary",
    title: "inc-2026-1219.txt",
    text: INCIDENT_DOC,
    fields: [
      {
        id: "sev",
        label: "Severity",
        typeLabel: "Enum",
        value: "SEV-2",
        span: spanOf(INCIDENT_DOC, "SEV-2"),
        confidence: 0.99,
      },
      {
        id: "owner",
        label: "Responder",
        typeLabel: "Person",
        value: "Maya Lin",
        span: spanOf(INCIDENT_DOC, "Maya Lin"),
        confidence: 0.97,
      },
      {
        id: "cause",
        label: "Root cause",
        typeLabel: "Text",
        value: "connection pool exhaustion",
        span: spanOf(INCIDENT_DOC, "connection pool exhaustion"),
        confidence: 0.94,
      },
      {
        id: "duration",
        label: "Time to recover",
        typeLabel: "Duration",
        value: "19 minutes",
        span: spanOf(INCIDENT_DOC, "19 minutes"),
        confidence: 0.98,
      },
      {
        id: "ticket",
        label: "Customer ticket",
        typeLabel: "ID",
        value: null,
        span: null,
        note: "No support ticket ID present in summary.",
      },
    ],
  },
];

export default function SourceMapDemo() {
  const [docId, setDocId] = createSignal<"invoice" | "incident">("invoice");
  const [selectedFieldId, setSelectedFieldId] = createSignal<string | null>("amount");

  const activeDoc = createMemo(() => FIXTURES.find((f) => f.id === docId()) ?? FIXTURES[0]);

  return (
    <div class="w-full min-w-0 mx-auto max-w-4xl space-y-3 p-4">
      <div class="flex items-center gap-2">
        {FIXTURES.map((item) => (
          <Button
            size="sm"
            variant="ghost"
            type="button"
            aria-pressed={docId() === item.id ? "true" : "false"}
            class={`rounded-lg border px-3 py-1 text-ui-sm focus:outline-none focus-key:underline ${
              docId() === item.id
                ? "border-border bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:bg-muted"
            }`}
            onClick={() => {
              setDocId(item.id);
              setSelectedFieldId(null);
            }}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <SourceMap
        documentTitle={activeDoc().title}
        documentText={activeDoc().text}
        fields={activeDoc().fields}
        selectedFieldId={selectedFieldId()}
        onSelectField={setSelectedFieldId}
        labels={{
          documentHeading: "Source document",
          fieldsHeading: "Extracted fields",
          notInInput: "Not in input",
          allFilter: "All",
          groundedFilter: "Grounded",
          missingFilter: "Not in input",
          groundedCount: "grounded",
          missingCount: "not in input",
          clearSelection: "Clear",
        }}
      />
    </div>
  );
}
