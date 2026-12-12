import { createSignal, Show } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Menu, MenuContent, MenuLinkItem, MenuTrigger } from "@ashlar-ui/ui/components/menu";
import { CheckIcon, ChevronDownIcon, CopyIcon, FileTextIcon, SparklesIcon } from "@ashlar-ui/ui/icons";
import { ui, type Locale } from "@/lib/i18n";

/**
 * "Copy page" split button: copies the page's Markdown twin; the menu opens the Markdown,
 * or hands the page URL to an assistant.
 */
export default function CopyPage(props: { markdownUrl: string; pageUrl: string; locale?: Locale }) {
  const t = ui(props.locale ?? "en");
  const [done, setDone] = createSignal(false);

  async function copy() {
    try {
      const md = await fetch(props.markdownUrl).then((r) => r.text());
      await navigator.clipboard.writeText(md);
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch {
      // network or clipboard blocked: nothing to show
    }
  }
  const prompt = () => encodeURIComponent(`Read ${props.pageUrl} so I can ask questions about it.`);

  return (
    <div class="inline-flex shrink-0 rounded-control-md shadow-raised">
      <Button size="sm" variant="ghost" onClick={copy} class="rounded-e-none font-medium">
        <Show when={done()} fallback={<CopyIcon data-icon="inline-start" />}>
          <CheckIcon data-icon="inline-start" />
        </Show>
        {done() ? t.copied : t.copyPage}
      </Button>
      <span class="w-px self-stretch bg-border" />
      <Menu align="end">
        <MenuTrigger as={Button} size="icon-sm" variant="ghost" aria-label={t.morePageActions} class="rounded-s-none">
          <ChevronDownIcon />
        </MenuTrigger>
        <MenuContent class="w-56">
          <MenuLinkItem href={props.markdownUrl} target="_blank" rel="noreferrer">
            <FileTextIcon />
            {t.viewMarkdown}
          </MenuLinkItem>
          <MenuLinkItem href={`https://chatgpt.com/?q=${prompt()}`} target="_blank" rel="noreferrer">
            <SparklesIcon />
            {t.openIn.replace("{0}", "ChatGPT")}
          </MenuLinkItem>
          <MenuLinkItem href={`https://claude.ai/new?q=${prompt()}`} target="_blank" rel="noreferrer">
            <SparklesIcon />
            {t.openIn.replace("{0}", "Claude")}
          </MenuLinkItem>
        </MenuContent>
      </Menu>
    </div>
  );
}
