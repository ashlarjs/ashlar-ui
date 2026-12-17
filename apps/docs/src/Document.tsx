import { HydrationScript } from "@solidjs/web";
import type { ParentProps } from "solid-js";
import { documentLocale } from "ashlarjs/i18n";
import { commandGroupScript } from "@ashlar-ui/ui/components/command-copy";
import { htmlLang, type Locale } from "../lib/i18n";
import { themeScript } from "../lib/theme";
import { tokensScript } from "../lib/customizer";

export default function Document(props: ParentProps) {
  return (
    <html lang={htmlLang(documentLocale() as Locale)}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        {/* Theme, accent and package manager before paint: the same keys as the theme menu, the pickers and PmCommand. */}
        <script innerHTML={themeScript} />
        {/* Tokens the reader set in the Customize drawer. */}
        <script innerHTML={tokensScript} />
        <script innerHTML={commandGroupScript("package-manager")} />
        <script
          innerHTML={
            'if(location.search.indexOf("glance=1")>-1)document.documentElement.dataset.glanceEmbed=""'
          }
        />
        <HydrationScript />
      </head>
      <body class="bg-background font-sans text-foreground antialiased">{props.children}</body>
    </html>
  );
}
