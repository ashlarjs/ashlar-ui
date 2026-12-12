/** Escape text and turn `code` spans into <code>, for doc strings rendered with set:html. */
export function inline(text: string | undefined): string {
  if (!text) return "";
  const esc = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return esc.replace(/`([^`]+)`/g, '<code class="rounded-sm bg-fill-hover px-1 py-px font-mono text-[0.92em]">$1</code>');
}
