import { CodeBlock, CodeGroup } from "@ashlar-ui/ui/components/code-block";

/** Several files behind tabs; `storageKey` keeps every group on the page on the same tab. */
export default function CodeBlockGroup() {
  return (
    <CodeGroup storageKey="example-lang" class="w-full max-w-xl">
      <CodeBlock title="fetch.ts" language="ts" code={`const res = await fetch("/api/projects");\nconst projects = await res.json();`} />
      <CodeBlock title="curl" language="bash" code={`curl https://api.example.com/v1/projects`} />
    </CodeGroup>
  );
}
