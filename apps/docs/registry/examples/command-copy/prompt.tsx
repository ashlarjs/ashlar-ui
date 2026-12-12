import { PromptCopy } from "@ashlar-ui/ui/components/command-copy";

/** Multi-line text to copy, such as a prompt for an agent. */
export default function CommandCopyPrompt() {
  return (
    <PromptCopy
      class="w-full max-w-md"
      title="Review prompt"
      text={"Review the open pull request.\nList correctness bugs first, then anything that breaks the design rules.\nKeep each finding to one line."}
    />
  );
}
