import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Short confirmations after an action: saved, copied, sent, moved to trash (with Undo).",
    "Background work people started and want to hear back from: uploads, exports (`toast.promise`).",
    "Errors that don't block the page, such as a sync that can be retried later.",
  ],
  whenNotToUse: [
    "Errors in a form: show them next to the field.",
    "Anything people must read or decide on: use Dialog or an inline banner.",
    "Long-running progress with details: use a progress panel.",
  ],
  accessibility: [
    `Toasts sit in a labelled region ("Notifications"); Alt+T moves focus to the newest.`,
    "Each toast is announced politely; errors are announced with high priority.",
    "Timers pause while the pointer is over the region or focus is inside it.",
    "Esc closes the focused toast; each toast has a labelled close button.",
  ],
  usage: {
    imports: `import { Toaster, toast } from "@/components/ui/toast"`,
    code: `// Once, near the root of the app
<Toaster />

// Anywhere
toast.success("Saved", { description: "Your changes are live." })`,
  },
  composition: `Toaster
└── toast(title, options)`,
  examples: [
    {
      id: "types",
      title: "Types",
    },
    {
      id: "with-action",
      title: "With Action",
    },
    {
      id: "promise",
      title: "Promise",
    },
    {
      id: "persistent",
      title: "Persistent",
    },
  ],
  notes: [
    {
      title: "Motion",
      body: "Toasts pile up with the newest in front and two older ones peeking out behind, smaller. Hover or focus the pile and it fans out into a list, pausing every timer. A new toast rises from the edge; a closing one sinks and fades where it stands while the rest close the gap; a swipe follows the pointer and flings it off past the edge. When a loading toast settles, its new icon pops in. With reduced motion toasts only fade.",
    },
    {
      title: "One region",
      body: "Only the first mounted `Toaster` renders, so it is safe to include one in several islands.",
    },
  ],
  api: [
    {
      name: "Toaster",
      description: "The region toasts appear in. Render once.",
      props: [
        {
          name: "position",
          type: `"top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"`,
          default: `"bottom-right"`,
        },
        {
          name: "duration",
          type: "number",
          default: "5000",
          description: "Default time on screen in ms.",
        },
        {
          name: "limit",
          type: "number",
          default: "3",
          description: "Toasts shown at once; older ones wait out of sight.",
        },
        {
          name: "expand",
          type: "boolean",
          default: "false",
          description: "Keep the pile fanned out as a list.",
        },
        {
          name: "label",
          type: "string",
          default: `"Notifications"`,
        },
        {
          name: "hotkey",
          type: "string[]",
          default: `["altKey", "KeyT"]`,
          description: "Modifier keys and a key code that move focus to the toasts.",
        },
      ],
    },
    {
      name: "toast",
      description: "Shows a toast and returns its id. Also `toast.success`, `.error`, `.warning`, `.info` and `.loading`.",
      props: [
        {
          name: "title",
          type: "JSX.Element",
        },
        {
          name: "options.description",
          type: "JSX.Element",
        },
        {
          name: "options.action",
          type: "{ label: string; onClick: (event) => void }",
          description: "A button; it closes the toast unless `onClick` calls `preventDefault()`.",
        },
        {
          name: "options.duration",
          type: "number",
          description: "`Infinity` keeps it open.",
        },
        {
          name: "options.icon",
          type: "JSX.Element",
        },
        {
          name: "options.onDismiss",
          type: "() => void",
        },
      ],
    },
    {
      name: "toast.promise",
      description: "A loading toast that turns into success or error when the promise settles.",
      props: [
        {
          name: "promise",
          type: "Promise<T> | () => Promise<T>",
        },
        {
          name: "messages",
          type: "{ loading, success, error }",
          description: "Each a title, `{ title, description }` or a function of the result.",
        },
      ],
    },
    {
      name: "toast.update",
      description: "Replaces an open toast's content in place.",
      props: [
        {
          name: "id",
          type: "number",
        },
        {
          name: "data",
          type: "{ title, description?, type?, … }",
        },
      ],
    },
    {
      name: "toast.dismiss",
      description: "Closes one toast, or all without an id.",
      props: [
        {
          name: "id",
          type: "number",
        },
      ],
    },
    {
      name: "useToast",
      description: "Returns `toast`, for code that prefers a hook.",
      props: [],
    },
  ],
} satisfies ComponentDoc;
