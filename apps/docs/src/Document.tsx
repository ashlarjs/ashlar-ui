import { HydrationScript } from "@solidjs/web";
import type { ParentProps } from "solid-js";
import { commandGroupScript } from "@ashlar-ui/ui/components/command-copy";
import { paletteScript } from "@ashlar-ui/ui/components/palette-picker";
import { themeScript } from "../lib/theme";

const markScript = [
  'var d=document.documentElement;',
  'addEventListener("animationstart",function f(e){if(e.animationName==="ashlar-assemble"){removeEventListener("animationstart",f);setTimeout(function(){d.dataset.markPlayed=""},1500)}});',
  'addEventListener("pointerover",function(e){var a=e.target.closest&&e.target.closest("a"),m=a&&a.querySelector(".ashlar-span");',
  'if(!m||a.contains(e.relatedTarget)||!("markPlayed" in d.dataset)||m.hasAttribute("data-replay"))return;',
  'm.setAttribute("data-replay","");setTimeout(function(){m.removeAttribute("data-replay")},1400)});',
].join("");

export default function Document(props: ParentProps) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        {/* Theme, palette and package manager before paint: the same keys as the theme menu, the pickers and PmCommand. */}
        <script innerHTML={themeScript} />
        <script innerHTML={paletteScript()} />
        <script innerHTML={commandGroupScript("package-manager")} />
        {/* The header mark assembles once per visit: after its first run, later headers show it at rest.
            Pointing at the logo link plays it again, one full run per hover. */}
        <script innerHTML={markScript} />
        <script innerHTML={'if(location.search.indexOf("glance=1")>-1)document.documentElement.dataset.glanceEmbed=""'} />
        <HydrationScript />
      </head>
      <body class="bg-background font-sans text-foreground antialiased">{props.children}</body>
    </html>
  );
}
