import { CodeBlock } from "@ashlar-ui/ui/components/code-block";

const CODE = `import { createSignal } from "solid-js";

export function Counter() {
  const [count, setCount] = createSignal(0);
  return <button onClick={() => setCount((c) => c + 1)}>{count()}</button>;
}`;

export default function CodeBlockDemo() {
  return <CodeBlock title="counter.tsx" language="tsx" code={CODE} lineNumbers highlightLines={[4]} class="w-full max-w-xl" />;
}
