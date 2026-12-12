import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Attaching documents or images to a form.",
    "Importing a CSV or a backup, with a clear limit on type and size.",
  ],
  whenNotToUse: [
    "Picking one small file inline: an `Input type=\"file\"` is lighter.",
    "Attachments in a chat composer: `ChatComposer` has its own tray.",
  ],
  accessibility: [
    "The zone is a button: Enter or Space opens the file picker, so it works without a mouse.",
    "Rejected files are listed in a `role=\"alert\"` line, so screen readers hear why.",
    "Each file's remove button is named \"Remove <file name>\".",
    "Inside a `Field`, the label and description are wired to the zone.",
  ],
  keyboard: [
    { keys: "Enter", action: "Opens the file picker." },
    { keys: "Space", action: "Opens the file picker." },
    { keys: "Tab", action: "Moves to each file's remove button." },
  ],
  usage: {
    imports: `import { FileUpload } from "@/components/ui/file-upload"`,
    code: `<FileUpload accept="image/*,.pdf" maxSize={10 * 1024 * 1024} onChange={setFiles} hint="PNG, JPG or PDF, up to 10 MB" />`,
  },
  examples: [
    { id: "validation", title: "Validation", description: "`accept`, `maxSize` and `maxFiles` turn files away with a reason; `onReject` hears about each." },
    { id: "progress", title: "Upload progress", description: "The component only collects files. Upload them yourself and pass `progress` by file name." },
    { id: "compact", title: "Compact", description: "`compact` makes the zone one line, for tight forms." },
  ],
  api: [
    {
      name: "FileUpload",
      extends: "div",
      props: [
        { name: "value", type: "File[]", description: "Controlled files." },
        { name: "defaultValue", type: "File[]" },
        { name: "onChange", type: "(files: File[]) => void" },
        { name: "onReject", type: "(rejections: FileRejection[]) => void", description: "`{ file, reason: \"type\" | \"size\" | \"count\", message }` for each file turned away." },
        { name: "accept", type: "string", description: "As on a file input, e.g. `image/*,.pdf`." },
        { name: "multiple", type: "boolean", default: "true" },
        { name: "maxSize", type: "number", description: "Bytes per file." },
        { name: "maxFiles", type: "number" },
        { name: "title", type: "JSX.Element", description: "Main line. Default \"Drop files here or browse\"." },
        { name: "hint", type: "JSX.Element", description: "Second line, e.g. the limits." },
        { name: "progress", type: "Record<string, number>", description: "0–100 per file name while you upload." },
        { name: "compact", type: "boolean" },
        { name: "hideList", type: "boolean", description: "Render your own list from `value`." },
        { name: "disabled", type: "boolean" },
        { name: "name", type: "string", description: "For native form posts." },
      ],
      dataAttributes: [{ name: "data-dragging", description: "On the zone while files are dragged over it." }],
    },
  ],
} satisfies ComponentDoc;
