import { SchemaTree, type SchemaNode } from "@ashlar-ui/ui/components/schema-tree"

const webhook: SchemaNode = {
  type: "object",
  required: ["url", "events"],
  properties: {
    url: { type: "string", format: "uri", description: "Receives a `POST` for each event." },
    events: { type: "array", items: { type: "string", enum: ["pet.created", "pet.deleted"] } },
    secret: { type: "string", description: "Signs each delivery with `HMAC-SHA256`." },
  },
}

/* Turns `code` spans in plain-text descriptions into code elements. */
function inlineCode(text: string) {
  return text.split(/(`[^`]+`)/g).map((part, i) => (part.startsWith("`") ? <code>{part.slice(1, -1)}</code> : part))
}

export default function SchemaTreeRender() {
  return (
    <SchemaTree
      schema={webhook}
      class="w-[min(48rem,calc(100vw-4rem))]"
      renderDescription={({ schema }) => (typeof schema.description === "string" ? inlineCode(schema.description) : schema.description)}
    />
  );
}
