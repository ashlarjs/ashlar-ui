/**
 * Hand-written documentation for one registry item, shown on /docs/<name>/.
 * Lives in content/docs/<name>.ts; examples live in registry/examples/<name>/<id>.tsx.
 * Inline text supports `code`.
 */
export type PropDoc = {
  name: string;
  /** TypeScript type as the user writes it, e.g. `"default" | "sm"` or `(value: string) => void`. */
  type: string;
  default?: string;
  description?: string;
  required?: boolean;
};

export type PartDoc = {
  /** Exported component or hook name. */
  name: string;
  description?: string;
  /** Where the rest of its props come from, e.g. `button`. */
  extends?: string;
  /** Docs for the primitive it extends. */
  extendsHref?: string;
  props: PropDoc[];
  /** data-* attributes useful for styling. */
  dataAttributes?: { name: string; description: string }[];
};

export type ExampleDoc = {
  /** File name without extension in registry/examples/<name>/. */
  id: string;
  title: string;
  description?: string;
};

export type ComponentDoc = {
  /** Situations this component is for, one line each. */
  whenToUse?: string[];
  /** Situations it is the wrong choice, each pointing at the right one. */
  whenNotToUse?: string[];
  /** How it reads to assistive technology and works from the keyboard, one line each. */
  accessibility?: string[];
  /** Key table shown under Accessibility: keys as written on the keyboard, e.g. "Shift + Tab". */
  keyboard?: { keys: string; action: string }[];
  /** Show the default demo again inside `dir="rtl"`. On by default for interactive categories. */
  rtl?: boolean;
  usage: { imports: string; code: string };
  /** Part tree, e.g. "Tabs\n└── TabsList". */
  composition?: string;
  examples: ExampleDoc[];
  api: PartDoc[];
  /** Short paragraphs (accessibility, motion, tips) shown before the API reference. */
  notes?: { title: string; body: string }[];
};
