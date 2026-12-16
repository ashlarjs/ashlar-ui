/** Sites built with AshlarUI, listed on /showcase. Newest first. */

import { REPO_URL } from "./pages";

export type ShowcaseSite = {
  name: string;
  url: string;
  description: string;
  /** Screenshots in public/showcase, 1600×1000, one per color scheme. */
  image: { light: string; dark: string; alt: string };
  /** The frameworks and platform it runs on. */
  stack: string[];
  /** AshlarUI components it uses: page slugs under /docs. */
  components: string[];
  source?: string;
};

export const SHOWCASE_TITLE = "Showcase";
export const SHOWCASE_DESCRIPTION = "Sites and apps built with AshlarUI.";

/** Where to suggest a site for the showcase. */
export const SHOWCASE_SUBMIT = `${REPO_URL}/issues/new?title=Showcase%3A%20`;

export const sites: ShowcaseSite[] = [
  {
    name: "clairvoyance",
    url: "https://clairvoyance.ashlarui.com",
    description:
      "A terminal for what your connection gives away: your IP, location and network, plus WebRTC leak, DNS leak and browser fingerprint tests. It has a command palette, five languages and a phone layout.",
    image: {
      light: "/showcase/clairvoyance-light.webp",
      dark: "/showcase/clairvoyance-dark.webp",
      alt: "clairvoyance: a terminal showing the results of its privacy tests, with an inspector panel listing the address, privacy, location and network fields.",
    },
    stack: ["AshlarJS", "Solid 2", "Cloudflare Workers"],
    components: ["window-frame", "command", "segmented-control", "theme-toggle", "kbd"],
    source: "https://github.com/sinhong2011/clairvoyance",
  },
];
