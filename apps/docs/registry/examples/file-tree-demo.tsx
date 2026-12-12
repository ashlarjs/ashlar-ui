import { createSignal } from "solid-js";
import { FileTree, FileTreeFile, FileTreeFolder } from "@ashlar-ui/ui/components/file-tree";

export default function FileTreeDemo() {
  const [value, setValue] = createSignal<string | null>("src/components/button.tsx");
  return (
    <div class="flex w-80 flex-col gap-2">
      <FileTree
        variant="card"
        label="Project files"
        value={value()}
        onValueChange={setValue}
        defaultExpanded={["src", "src/components"]}
      >
        <FileTreeFolder name="src">
          <FileTreeFolder name="components">
            <FileTreeFile name="button.tsx" />
            <FileTreeFile name="button.module.css" />
            <FileTreeFile name="input.tsx" />
          </FileTreeFolder>
          <FileTreeFolder name="hooks">
            <FileTreeFile name="use-media-query.ts" />
          </FileTreeFolder>
          <FileTreeFile name="page.tsx" />
        </FileTreeFolder>
        <FileTreeFolder name="public">
          <FileTreeFile name="favicon.ico" />
        </FileTreeFolder>
        <FileTreeFile name="README.md" />
        <FileTreeFile name="package.json" />
        <FileTreeFile name="tsconfig.json" />
      </FileTree>
    </div>
  );
}
