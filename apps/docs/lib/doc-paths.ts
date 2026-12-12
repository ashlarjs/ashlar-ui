import { getItems } from "./docs";
import { guides } from "./guides";

/** Every docs page's slug: the guides (/docs/ is "index") and one page per component. */
export function docPaths() {
  return [
    ...guides.map((g) => ({ params: { slug: g.slug === "index" ? undefined : g.slug } })),
    ...getItems().map((i) => ({ params: { slug: i.name } })),
  ];
}
